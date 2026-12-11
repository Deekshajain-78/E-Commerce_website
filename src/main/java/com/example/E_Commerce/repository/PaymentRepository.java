package com.example.E_Commerce.repository;

import com.example.E_Commerce.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByOrderId(Long orderId);
    Optional<Payment> findByProviderAndProviderPaymentId(String provider, String providerPaymentId);
}
