package com.example.E_Commerce.dto.address;

public record AddressResponse(
        Long id,
        String label,
        String recipientName,
        String phone,
        String addressLine1,
        String addressLine2,
        String city,
        String stateOrRegion,
        String postalCode,
        String countryCode,
        boolean defaultAddress
) {
}
