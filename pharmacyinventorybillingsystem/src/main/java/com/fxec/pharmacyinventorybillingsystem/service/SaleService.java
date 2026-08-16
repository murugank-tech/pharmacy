package com.fxec.pharmacyinventorybillingsystem.service;

import com.fxec.pharmacyinventorybillingsystem.dto.SaleItemRequest;
import com.fxec.pharmacyinventorybillingsystem.dto.SaleRequest;
import com.fxec.pharmacyinventorybillingsystem.entity.*;
import com.fxec.pharmacyinventorybillingsystem.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class SaleService {

    @Autowired
    private SaleRepository saleRepository;

    @Autowired
    private MedicineRepository medicineRepository;

    @Autowired
    private BatchRepository batchRepository;

    @Autowired
    private InventoryTransactionRepository inventoryTransactionRepository;

    @Autowired
    private UserRepository userRepository;

    private static final double TAX_RATE = 0.05; // 5% GST

    @Transactional
    public Sale createSale(SaleRequest request, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Sale sale = new Sale();
        sale.setCustomerName(request.getCustomerName());
        sale.setCustomerPhone(request.getCustomerPhone());
        sale.setSaleDate(LocalDateTime.now());
        sale.setPaymentMethod(PaymentMethod.valueOf(request.getPaymentMethod()));
        sale.setCreatedBy(user);

        // Generate invoice number: INV-YYYYMMDD-NNNN
        String invoiceNumber = generateInvoiceNumber();
        sale.setInvoiceNumber(invoiceNumber);

        double subtotal = 0;

        for (SaleItemRequest itemReq : request.getItems()) {
            Medicine medicine = medicineRepository.findById(itemReq.getMedicineId())
                    .orElseThrow(() -> new RuntimeException("Medicine not found: " + itemReq.getMedicineId()));

            // Get batch: use specified batch or FEFO auto-selection
            Batch batch;
            if (itemReq.getBatchId() != null) {
                batch = batchRepository.findById(itemReq.getBatchId())
                        .orElseThrow(() -> new RuntimeException("Batch not found: " + itemReq.getBatchId()));
            } else {
                // FEFO: First Expiry, First Out
                List<Batch> availableBatches = batchRepository
                        .findByMedicineIdAndAvailableQuantityGreaterThanAndExpiryDateAfterOrderByExpiryDateAsc(
                                itemReq.getMedicineId(), 0, LocalDate.now());
                if (availableBatches.isEmpty()) {
                    throw new RuntimeException("No available stock for: " + medicine.getName());
                }
                batch = availableBatches.get(0);
            }

            // Validate stock
            if (batch.getAvailableQuantity() < itemReq.getQuantity()) {
                throw new RuntimeException("Insufficient stock for " + medicine.getName()
                        + " (Batch: " + batch.getBatchNumber()
                        + ", Available: " + batch.getAvailableQuantity()
                        + ", Requested: " + itemReq.getQuantity() + ")");
            }

            // Reduce batch stock
            batch.setAvailableQuantity(batch.getAvailableQuantity() - itemReq.getQuantity());
            batchRepository.save(batch);

            // Create sale item
            double itemAmount = batch.getSellingPrice() * itemReq.getQuantity();
            SaleItem saleItem = new SaleItem();
            saleItem.setSale(sale);
            saleItem.setBatch(batch);
            saleItem.setMedicine(medicine);
            saleItem.setQuantity(itemReq.getQuantity());
            saleItem.setUnitPrice(batch.getSellingPrice());
            saleItem.setDiscount(0);
            saleItem.setAmount(itemAmount);
            sale.getItems().add(saleItem);

            subtotal += itemAmount;

            // Log inventory transaction
            InventoryTransaction txn = new InventoryTransaction();
            txn.setBatch(batch);
            txn.setMedicine(medicine);
            txn.setType(TransactionType.SALE);
            txn.setQuantity(-itemReq.getQuantity());
            txn.setNotes("Sale - Invoice: " + invoiceNumber);
            txn.setCreatedBy(user);
            inventoryTransactionRepository.save(txn);
        }

        sale.setSubtotal(subtotal);
        sale.setDiscount(request.getDiscount());
        double taxableAmount = subtotal - request.getDiscount();
        sale.setTax(Math.round(taxableAmount * TAX_RATE * 100.0) / 100.0);
        sale.setTotalAmount(Math.round((taxableAmount + sale.getTax()) * 100.0) / 100.0);

        return saleRepository.save(sale);
    }

    public List<Sale> getAllSales() {
        return saleRepository.findAllByOrderBySaleDateDesc();
    }

    public Sale getSaleById(Long id) {
        return saleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Sale not found with id: " + id));
    }

    public List<Sale> searchByInvoice(String invoiceNumber) {
        return saleRepository.findByInvoiceNumberContainingIgnoreCase(invoiceNumber);
    }

    private String generateInvoiceNumber() {
        long count = saleRepository.count() + 1;
        return String.format("INV-%tY%<tm%<td-%04d", LocalDateTime.now(), count);
    }
}
