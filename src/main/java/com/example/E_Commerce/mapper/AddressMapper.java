package com.example.E_Commerce.mapper;

import com.example.E_Commerce.dto.address.AddressResponse;
import com.example.E_Commerce.entity.Address;
import org.springframework.stereotype.Component;

@Component
public class AddressMapper {

    public AddressResponse toResponse(Address address) {
        return new AddressResponse(
                address.getId(),
                address.getLabel(),
                address.getRecipientName(),
                address.getPhone(),
                address.getAddressLine1(),
                address.getAddressLine2(),
                address.getCity(),
                address.getStateOrRegion(),
                address.getPostalCode(),
                address.getCountryCode(),
                address.isDefaultAddress()
        );
    }
}
