package com.example.E_Commerce.service.impl;

import com.example.E_Commerce.dto.address.AddressRequest;
import com.example.E_Commerce.dto.address.AddressResponse;
import com.example.E_Commerce.entity.Address;
import com.example.E_Commerce.entity.User;
import com.example.E_Commerce.exception.ResourceNotFoundException;
import com.example.E_Commerce.mapper.AddressMapper;
import com.example.E_Commerce.repository.AddressRepository;
import com.example.E_Commerce.repository.UserRepository;
import com.example.E_Commerce.service.AddressService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AddressServiceImpl implements AddressService {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;
    private final AddressMapper addressMapper;

    public AddressServiceImpl(
            AddressRepository addressRepository,
            UserRepository userRepository,
            AddressMapper addressMapper
    ) {
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
        this.addressMapper = addressMapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AddressResponse> getMyAddresses(String email) {
        User user = findUser(email);
        return addressRepository.findByUserId(user.getId()).stream()
                .map(addressMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public AddressResponse createAddress(String email, AddressRequest request) {
        User user = findUser(email);
        boolean makeDefault = request.defaultAddress() == null
                ? addressRepository.findByUserId(user.getId()).isEmpty()
                : request.defaultAddress();

        if (makeDefault) {
            addressRepository.findByUserId(user.getId()).forEach(address -> {
                address.setDefaultAddress(false);
            });
        }

        Address address = new Address();
        address.setUser(user);
        address.setLabel(request.label());
        address.setRecipientName(request.recipientName());
        address.setPhone(request.phone());
        address.setAddressLine1(request.addressLine1());
        address.setAddressLine2(request.addressLine2());
        address.setCity(request.city());
        address.setStateOrRegion(request.stateOrRegion());
        address.setPostalCode(request.postalCode());
        address.setCountryCode(request.countryCode().toUpperCase());
        address.setDefaultAddress(makeDefault);
        return addressMapper.toResponse(addressRepository.save(address));
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
