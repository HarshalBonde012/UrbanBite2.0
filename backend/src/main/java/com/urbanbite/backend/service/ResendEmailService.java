package com.urbanbite.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class ResendEmailService {

    private final RestClient restClient;
    private final String apiKey;
    private final String fromEmail;

    public ResendEmailService(
            @Value("${resend.api.key:}") String apiKey,
            @Value("${resend.from:onboarding@resend.dev}") String fromEmail) {
        this.apiKey = apiKey;
        this.fromEmail = fromEmail;
        this.restClient = RestClient.builder()
            .baseUrl("https://api.resend.com")
            .build();
    }

    public void sendPasswordResetOtp(String recipientEmail, String otp) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("Resend API key is missing. Set RESEND_API_KEY before starting the backend.");
        }

        String html = """
            <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:28px;color:#211c19">
              <h2 style="margin-bottom:8px">Reset your UrbanBite password</h2>
              <p>Use the verification code below to reset your password.</p>
              <div style="font-size:32px;font-weight:700;letter-spacing:8px;background:#f4eee6;padding:18px;text-align:center;margin:24px 0">
                %s
              </div>
              <p>This code expires in 5 minutes and can be used only once.</p>
              <p style="color:#85796e;font-size:12px">If you did not request a password reset, you can ignore this email.</p>
            </div>
            """.formatted(otp);

        Map<String, Object> payload = Map.of(
            "from", fromEmail,
            "to", List.of(recipientEmail),
            "subject", "Your UrbanBite password reset code",
            "html", html
        );

        restClient.post()
            .uri("/emails")
            .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
            .contentType(MediaType.APPLICATION_JSON)
            .body(payload)
            .retrieve()
            .toBodilessEntity();
    }
}
