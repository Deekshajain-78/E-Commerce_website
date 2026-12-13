package com.example.E_Commerce.service;

import com.example.E_Commerce.dto.address.AddressRequest;
import com.example.E_Commerce.dto.address.AddressResponse;

import java.util.List;

public interface AddressService {
    List<AddressResponse> getMyAddresses(String email);
    AddressResponse createAddress(String email, AddressRequest request);
}
