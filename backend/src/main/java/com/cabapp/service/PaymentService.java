package com.cabapp.service;

import com.cabapp.entity.*;
import com.cabapp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final RideRepository rideRepository;
    private final EmailService emailService;

    /**
     * Demo payment processing – simulates Stripe Flow without real API key.
     * In production, replace processDemo() with Stripe PaymentIntent creation.
     */
    public Payment processPayment(Long rideId, String method) {
        Ride ride = rideRepository.findById(rideId)
                .orElseThrow(() -> new RuntimeException("Ride not found"));

        if (ride.getStatus() != Ride.RideStatus.COMPLETED) {
            throw new RuntimeException("Ride must be completed before payment");
        }

        Payment existing = paymentRepository.findByRideId(rideId).orElse(null);
        if (existing != null) {
            if (existing.getStatus() == Payment.PaymentStatus.SUCCESS) {
                throw new RuntimeException("Ride already paid");
            }
            return existing;
        }

        double amount = ride.getFinalFare() != null ? ride.getFinalFare() : ride.getEstimatedFare();

        // Demo payment always succeeds
        Payment payment = Payment.builder()
                .ride(ride)
                .amount(amount)
                .method(Payment.PaymentMethod.valueOf(method.toUpperCase().replace(" ", "_")))
                .status(Payment.PaymentStatus.SUCCESS)
                .transactionId("DEMO_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .build();

        payment = paymentRepository.save(payment);

        // Send receipt email
        emailService.sendPaymentReceipt(
            ride.getRider().getEmail(),
            ride.getRider().getName(),
            rideId,
            amount
        );

        return payment;
    }

    public Payment getPaymentByRide(Long rideId) {
        return paymentRepository.findByRideId(rideId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));
    }
}
