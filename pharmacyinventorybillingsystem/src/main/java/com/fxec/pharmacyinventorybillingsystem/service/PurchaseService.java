package com.fxec.pharmacyinventorybillingsystem.service;

import com.fxec.pharmacyinventorybillingsystem.dto.PurchaseItemRequest;
import com.fxec.pharmacyinventorybillingsystem.dto.PurchaseRequest;
import com.fxec.pharmacyinventorybillingsystem.entity.*;
import com.fxec.pharmacyinventorybillingsystem.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class PurchaseService {

    @Autowired
    private PurchaseRepository purchaseRepository;

    @Autowired
    private MedicineRepository medicineRepository;

    @Autowired
    private SupplierRepository supplierRepository;

    @Autowired
    private BatchRepository batchRepository;

    @Autowired
    private InventoryTransactionRepository inventoryTransactionRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public Purchase createPurchase(PurchaseRequest request, String username) {
        Supplier supplier = supplierRepository.findById(request.getSupplierId())
                .orElseThrow(() -> new RuntimeException("Supplier not found"));

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Purchase purchase = new Purchase();
        purchase.setSupplier(supplier);
        purchase.setInvoiceNumber(request.getInvoiceNumber());
        purchase.setPurchaseDate(LocalDate.now());
        purchase.setNotes(request.getNotes());
        purchase.setCreatedBy(user);

        double totalAmount = 0;

        for (PurchaseItemRequest itemReq : request.getItems()) {
            Medicine medicine = medicineRepository.findById(itemReq.getMedicineId())
                    .orElseThrow(() -> new RuntimeException("Medicine not found: " + itemReq.getMedicineId()));

            // Create batch for this purchase item
            Batch batch = new Batch();
            batch.setMedicine(medicine);
            batch.setSupplier(supplier);
            batch.setBatchNumber(itemReq.getBatchNumber());
            batch.setMfgDate(itemReq.getMfgDate());
            batch.setExpiryDate(itemReq.getExpiryDate());
            batch.setPurchasePrice(itemReq.getPurchasePrice());
            batch.setSellingPrice(itemReq.getSellingPrice());
            batch.setQuantity(itemReq.getQuantity());
            batch.setAvailableQuantity(itemReq.getQuantity());
            batch = batchRepository.save(batch);

            // Create purchase item
            double itemAmount = itemReq.getQuantity() * itemReq.getPurchasePrice();
            PurchaseItem purchaseItem = new PurchaseItem();
            purchaseItem.setPurchase(purchase);
            purchaseItem.setMedicine(medicine);
            purchaseItem.setBatch(batch);
            purchaseItem.setQuantity(itemReq.getQuantity());
            purchaseItem.setPurchasePrice(itemReq.getPurchasePrice());
            purchaseItem.setSellingPrice(itemReq.getSellingPrice());
            purchaseItem.setAmount(itemAmount);
            purchase.getItems().add(purchaseItem);

            totalAmount += itemAmount;

            // Log inventory transaction
            InventoryTransaction txn = new InventoryTransaction();
            txn.setBatch(batch);
            txn.setMedicine(medicine);
            txn.setType(TransactionType.PURCHASE);
            txn.setQuantity(itemReq.getQuantity());
            txn.setNotes("Purchase from " + supplier.getName() + " - Invoice: " + request.getInvoiceNumber());
            txn.setCreatedBy(user);
            inventoryTransactionRepository.save(txn);
        }

        purchase.setTotalAmount(totalAmount);
        return purchaseRepository.save(purchase);
    }

    public List<Purchase> getAllPurchases() {
        return purchaseRepository.findAllByOrderByCreatedAtDesc();
    }

    public Purchase getPurchaseById(Long id) {
        return purchaseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Purchase not found with id: " + id));
    }
}
