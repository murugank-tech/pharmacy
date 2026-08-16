package com.fxec.pharmacyinventorybillingsystem.controller;

import com.fxec.pharmacyinventorybillingsystem.dto.LoginRequest;
import com.fxec.pharmacyinventorybillingsystem.dto.LoginResponse;
import com.fxec.pharmacyinventorybillingsystem.dto.RegisterRequest;
import com.fxec.pharmacyinventorybillingsystem.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(@RequestBody RegisterRequest request) {
        LoginResponse response = authService.register(request);
        return ResponseEntity.ok(response);
    }
}
