package com.fxec.pharmacyinventorybillingsystem.dto;

public class SaleItemRequest {
    private Long medicineId;
    private Long batchId;
    private int quantity;

    public SaleItemRequest() {}

    public Long getMedicineId() { return medicineId; }
    public void setMedicineId(Long medicineId) { this.medicineId = medicineId; }
    public Long getBatchId() { return batchId; }
    public void setBatchId(Long batchId) { this.batchId = batchId; }
    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
}
