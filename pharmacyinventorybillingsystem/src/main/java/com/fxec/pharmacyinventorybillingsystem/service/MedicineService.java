package com.fxec.pharmacyinventorybillingsystem.service;

import com.fxec.pharmacyinventorybillingsystem.entity.Medicine;
import com.fxec.pharmacyinventorybillingsystem.repository.BatchRepository;
import com.fxec.pharmacyinventorybillingsystem.repository.MedicineRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
public class MedicineService {

    @Autowired
    private MedicineRepository medicineRepository;

    @Autowired
    private BatchRepository batchRepository;

    public Medicine saveMedicine(Medicine medicine) {
        return medicineRepository.save(medicine);
    }

    public List<Medicine> getAllMedicines() {
        return medicineRepository.findAll();
    }

    public List<Medicine> getActiveMedicines() {
        return medicineRepository.findByActiveTrue();
    }

    public Medicine getMedicineById(Long id) {
        return medicineRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Medicine not found with id: " + id));
    }

    public List<Medicine> searchMedicines(String query) {
        return medicineRepository.findByNameContainingIgnoreCase(query);
    }

    public List<Medicine> getMedicinesByCategory(Long categoryId) {
        return medicineRepository.findByCategoryId(categoryId);
    }

    public Medicine updateMedicine(Long id, Medicine updatedMedicine) {
        return medicineRepository.findById(id).map(medicine -> {
            medicine.setName(updatedMedicine.getName());
            medicine.setGenericName(updatedMedicine.getGenericName());
            medicine.setCategory(updatedMedicine.getCategory());
            medicine.setManufacturer(updatedMedicine.getManufacturer());
            medicine.setDosageForm(updatedMedicine.getDosageForm());
            medicine.setStrength(updatedMedicine.getStrength());
            medicine.setUnit(updatedMedicine.getUnit());
            medicine.setReorderLevel(updatedMedicine.getReorderLevel());
            medicine.setPrescriptionRequired(updatedMedicine.isPrescriptionRequired());
            medicine.setActive(updatedMedicine.isActive());
            return medicineRepository.save(medicine);
        }).orElseThrow(() -> new RuntimeException("Medicine not found with id: " + id));
    }

    public void deleteMedicine(Long id) {
        Medicine medicine = getMedicineById(id);
        medicine.setActive(false);
        medicineRepository.save(medicine);
    }

    // Get medicines with their total stock (aggregated from batches)
    public List<Map<String, Object>> getMedicinesWithStock() {
        List<Medicine> medicines = medicineRepository.findByActiveTrue();
        List<Map<String, Object>> result = new ArrayList<>();

        for (Medicine med : medicines) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", med.getId());
            map.put("name", med.getName());
            map.put("genericName", med.getGenericName());
            map.put("category", med.getCategory() != null ? med.getCategory().getName() : null);
            map.put("categoryId", med.getCategory() != null ? med.getCategory().getId() : null);
            map.put("manufacturer", med.getManufacturer());
            map.put("dosageForm", med.getDosageForm());
            map.put("strength", med.getStrength());
            map.put("unit", med.getUnit());
            map.put("reorderLevel", med.getReorderLevel());
            map.put("prescriptionRequired", med.isPrescriptionRequired());

            int totalStock = batchRepository.getTotalAvailableStock(med.getId(), LocalDate.now());
            map.put("totalStock", totalStock);

            String status;
            if (totalStock == 0) {
                status = "OUT_OF_STOCK";
            } else if (totalStock <= med.getReorderLevel()) {
                status = "LOW_STOCK";
            } else {
                status = "IN_STOCK";
            }
            map.put("status", status);

            result.add(map);
        }

        return result;
    }
}