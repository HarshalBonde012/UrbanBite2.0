package com.urbanbite.backend.repository;

import com.urbanbite.backend.entity.PasswordResetOtp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

public interface PasswordResetOtpRepository extends JpaRepository<PasswordResetOtp, Long> {

    Optional<PasswordResetOtp> findByEmailIgnoreCase(String email);

    @Transactional
    void deleteByEmailIgnoreCase(String email);
}
