package com.urbanbite.backend.service;

import com.urbanbite.backend.entity.PasswordResetOtp;
import com.urbanbite.backend.entity.User;
import com.urbanbite.backend.repository.PasswordResetOtpRepository;
import com.urbanbite.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Optional;

@Service
public class PasswordResetService {

    private static final Logger log = LoggerFactory.getLogger(PasswordResetService.class);
    private static final int OTP_EXPIRY_MINUTES = 5;
    private static final int MAX_OTP_ATTEMPTS = 5;
    private static final int RESEND_COOLDOWN_SECONDS = 60;
    private static final String GENERIC_RESPONSE =
        "If an account exists for this email, a password reset code has been sent.";

    private final UserRepository userRepository;
    private final PasswordResetOtpRepository otpRepository;
    private final PasswordEncoder passwordEncoder;
    private final ResendEmailService resendEmailService;
    private final SecureRandom secureRandom = new SecureRandom();

    public PasswordResetService(
            UserRepository userRepository,
            PasswordResetOtpRepository otpRepository,
            PasswordEncoder passwordEncoder,
            ResendEmailService resendEmailService) {
        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        this.passwordEncoder = passwordEncoder;
        this.resendEmailService = resendEmailService;
    }

    public String requestPasswordReset(String rawEmail) {
        String email = normalizeEmail(rawEmail);
        LocalDateTime now = LocalDateTime.now();

        Optional<PasswordResetOtp> previous = otpRepository.findByEmailIgnoreCase(email);
        if (previous.isPresent()
                && previous.get().getCreatedAt().isAfter(now.minusSeconds(RESEND_COOLDOWN_SECONDS))) {
            return GENERIC_RESPONSE;
        }

        otpRepository.deleteByEmailIgnoreCase(email);

        Optional<User> userOptional = userRepository.findByEmailIgnoreCase(email);
        if (userOptional.isEmpty()) {
            return GENERIC_RESPONSE;
        }

        String otp = String.format("%06d", secureRandom.nextInt(1_000_000));

        PasswordResetOtp resetOtp = new PasswordResetOtp();
        resetOtp.setEmail(email);
        resetOtp.setOtpHash(passwordEncoder.encode(otp));
        resetOtp.setCreatedAt(now);
        resetOtp.setExpiresAt(now.plusMinutes(OTP_EXPIRY_MINUTES));
        resetOtp.setAttempts(0);
        otpRepository.save(resetOtp);

        try {
            resendEmailService.sendPasswordResetOtp(email, otp);
        } catch (RuntimeException ex) {
            otpRepository.deleteByEmailIgnoreCase(email);
            log.error("Unable to send password reset email through Resend.");
            return GENERIC_RESPONSE;
        }

        return GENERIC_RESPONSE;
    }

    public void resetPassword(String rawEmail, String otp, String newPassword) {
        String email = normalizeEmail(rawEmail);

        PasswordResetOtp resetOtp = otpRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new IllegalArgumentException("Invalid or expired reset code. Request a new code."));

        if (!resetOtp.getExpiresAt().isAfter(LocalDateTime.now())) {
            otpRepository.deleteByEmailIgnoreCase(email);
            throw new IllegalArgumentException("This reset code has expired. Request a new code.");
        }

        if (resetOtp.getAttempts() >= MAX_OTP_ATTEMPTS) {
            otpRepository.deleteByEmailIgnoreCase(email);
            throw new IllegalArgumentException("Too many incorrect attempts. Request a new code.");
        }

        if (!passwordEncoder.matches(otp, resetOtp.getOtpHash())) {
            int attempts = resetOtp.getAttempts() + 1;
            if (attempts >= MAX_OTP_ATTEMPTS) {
                otpRepository.deleteByEmailIgnoreCase(email);
                throw new IllegalArgumentException("Too many incorrect attempts. Request a new code.");
            }

            resetOtp.setAttempts(attempts);
            otpRepository.save(resetOtp);
            throw new IllegalArgumentException("Incorrect reset code. Please try again.");
        }

        User user = userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new IllegalArgumentException("Invalid or expired reset code. Request a new code."));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        otpRepository.deleteByEmailIgnoreCase(email);
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}
