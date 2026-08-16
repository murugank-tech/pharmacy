package com.fxec.pharmacyinventorybillingsystem.service;

import com.fxec.pharmacyinventorybillingsystem.entity.Batch;
import com.fxec.pharmacyinventorybillingsystem.repository.BatchRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
public class BatchService {

    @Autowired
    private BatchRepository batchRepository;

    public List<Batch> getBatchesByMedicine(Long medicineId) {
        return batchRepository.findByMedicineId(medicineId);
    }

    public Batch getBatchById(Long id) {
        return batchRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Batch not found with id: " + id));
    }

    // FEFO: Get the best batch to sell (earliest expiry, not expired, has stock)
    public Batch getFefoBatch(Long medicineId) {
        List<Batch> batches = batchRepository
                .findByMedicineIdAndAvailableQuantityGreaterThanAndExpiryDateAfterOrderByExpiryDateAsc(
                        medicineId, 0, LocalDate.now());

        if (batches.isEmpty()) {
            throw new RuntimeException("No available stock for this medicine");
        }
        return batches.get(0);
    }

    // Get expired batches
    public List<Batch> getExpiredBatches() {
        return batchRepository.findByExpiryDateBeforeAndAvailableQuantityGreaterThan(LocalDate.now(), 0);
    }

    // Get batches expiring within N days
    public List<Batch> getExpiringSoonBatches(int days) {
        LocalDate today = LocalDate.now();
        LocalDate futureDate = today.plusDays(days);
        return batchRepository.findByExpiryDateBetweenAndAvailableQuantityGreaterThan(today, futureDate, 0);
    }

    // Get all batches with available stock, enriched with expiry status
    public List<Map<String, Object>> getAllBatchesWithStatus() {
        List<Batch> batches = batchRepository.findByAvailableQuantityGreaterThan(0);
        List<Map<String, Object>> result = new ArrayList<>();
        LocalDate today = LocalDate.now();

        for (Batch batch : batches) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", batch.getId());
            map.put("medicineName", batch.getMedicine().getName());
            map.put("medicineId", batch.getMedicine().getId());
            map.put("batchNumber", batch.getBatchNumber());
            map.put("supplierName", batch.getSupplier() != null ? batch.getSupplier().getName() : null);
            map.put("mfgDate", batch.getMfgDate());
            map.put("expiryDate", batch.getExpiryDate());
            map.put("purchasePrice", batch.getPurchasePrice());
            map.put("sellingPrice", batch.getSellingPrice());
            map.put("quantity", batch.getQuantity());
            map.put("availableQuantity", batch.getAvailableQuantity());

            // Expiry status
            String expiryStatus;
            if (batch.getExpiryDate().isBefore(today)) {
                expiryStatus = "EXPIRED";
            } else if (batch.getExpiryDate().isBefore(today.plusDays(30))) {
                expiryStatus = "EXPIRING_30";
            } else if (batch.getExpiryDate().isBefore(today.plusDays(90))) {
                expiryStatus = "EXPIRING_90";
            } else {
                expiryStatus = "GOOD";
            }
            map.put("expiryStatus", expiryStatus);

            result.add(map);
        }

        return result;
    }
}
