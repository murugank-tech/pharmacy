package com.fxec.pharmacyinventorybillingsystem.controller;

import com.fxec.pharmacyinventorybillingsystem.entity.Batch;
import com.fxec.pharmacyinventorybillingsystem.service.BatchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/batches")
public class BatchController {

    @Autowired
    private BatchService batchService;

    @GetMapping("/medicine/{medicineId}")
    public ResponseEntity<List<Batch>> getBatchesByMedicine(@PathVariable Long medicineId) {
        return ResponseEntity.ok(batchService.getBatchesByMedicine(medicineId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Batch> getBatchById(@PathVariable Long id) {
        return ResponseEntity.ok(batchService.getBatchById(id));
    }

    @GetMapping("/fefo/{medicineId}")
    public ResponseEntity<Batch> getFefoBatch(@PathVariable Long medicineId) {
        return ResponseEntity.ok(batchService.getFefoBatch(medicineId));
    }

    @GetMapping("/expired")
    public ResponseEntity<List<Batch>> getExpiredBatches() {
        return ResponseEntity.ok(batchService.getExpiredBatches());
    }

    @GetMapping("/expiring")
    public ResponseEntity<List<Batch>> getExpiringSoonBatches(@RequestParam(defaultValue = "90") int days) {
        return ResponseEntity.ok(batchService.getExpiringSoonBatches(days));
    }

    @GetMapping("/inventory")
    public ResponseEntity<List<Map<String, Object>>> getAllBatchesWithStatus() {
        return ResponseEntity.ok(batchService.getAllBatchesWithStatus());
    }
}
