package com.cabapp.controller;

import com.cabapp.entity.Payment;
import com.cabapp.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/process")
    public ResponseEntity<?> processPayment(@RequestBody Map<String, Object> body) {
        try {
            Long rideId = Long.parseLong(body.get("rideId").toString());
            String method = body.getOrDefault("method", "DEMO_CARD").toString();
            Payment payment = paymentService.processPayment(rideId, method);
            return ResponseEntity.ok(Map.of(
                "paymentId", payment.getId(),
                "transactionId", payment.getTransactionId(),
                "amount", payment.getAmount(),
                "status", payment.getStatus(),
                "message", "Payment successful! Receipt sent to your email."
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/ride/{rideId}")
    public ResponseEntity<?> getPayment(@PathVariable Long rideId) {
        try {
            Payment payment = paymentService.getPaymentByRide(rideId);
            return ResponseEntity.ok(Map.of(
                "paymentId", payment.getId(),
                "transactionId", payment.getTransactionId(),
                "amount", payment.getAmount(),
                "status", payment.getStatus(),
                "method", payment.getMethod()
            ));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}
