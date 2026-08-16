package com.fxec.pharmacyinventorybillingsystem.controller;

import com.fxec.pharmacyinventorybillingsystem.dto.SaleRequest;
import com.fxec.pharmacyinventorybillingsystem.entity.Sale;
import com.fxec.pharmacyinventorybillingsystem.service.SaleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sales")
public class SaleController {

    @Autowired
    private SaleService saleService;

    @PostMapping
    public ResponseEntity<Sale> createSale(@RequestBody SaleRequest request, Authentication auth) {
        Sale sale = saleService.createSale(request, auth.getName());
        return ResponseEntity.ok(sale);
    }

    @GetMapping
    public ResponseEntity<List<Sale>> getAllSales() {
        return ResponseEntity.ok(saleService.getAllSales());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Sale> getSaleById(@PathVariable Long id) {
        return ResponseEntity.ok(saleService.getSaleById(id));
    }

    @GetMapping("/search")
    public ResponseEntity<List<Sale>> searchByInvoice(@RequestParam String invoiceNumber) {
        return ResponseEntity.ok(saleService.searchByInvoice(invoiceNumber));
    }
}
