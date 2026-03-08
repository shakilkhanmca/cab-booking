package com.cabapp.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Async
    public void sendVerificationEmail(String toEmail, String name, String token) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Verify Your CabRush Account 🚖");
            message.setText(
                "Hi " + name + "!\n\n" +
                "Welcome to CabRush! Please click the link below to verify your email address:\n\n" +
                frontendUrl + "/verify-email?token=" + token + "\n\n" +
                "This link will expire in 24 hours.\n\n" +
                "If you did not create this account, please ignore this email.\n\n" +
                "Best regards,\nThe CabRush Team"
            );
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Email sending failed (dev mode): " + e.getMessage());
        }
    }

    @Async
    public void sendRideConfirmation(String toEmail, String riderName, Long rideId, String pickup, String drop) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Ride Confirmation - CabRush #" + rideId);
            message.setText(
                "Hi " + riderName + "!\n\n" +
                "Your ride has been confirmed:\n\n" +
                "Ride ID: #" + rideId + "\n" +
                "Pickup: " + pickup + "\n" +
                "Drop: " + drop + "\n\n" +
                "Track your ride in the app.\n\n" +
                "Safe travels!\nCabRush Team"
            );
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Email sending failed (dev mode): " + e.getMessage());
        }
    }

    @Async
    public void sendPaymentReceipt(String toEmail, String name, Long rideId, Double amount) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Payment Receipt - CabRush #" + rideId);
            message.setText(
                "Hi " + name + "!\n\n" +
                "Your payment has been processed:\n\n" +
                "Ride ID: #" + rideId + "\n" +
                "Amount Paid: ₹" + String.format("%.2f", amount) + "\n" +
                "Status: Successful ✓\n\n" +
                "Thank you for riding with CabRush!\nCabRush Team"
            );
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Email sending failed (dev mode): " + e.getMessage());
        }
    }
}
