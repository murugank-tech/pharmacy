package com.fxec.pharmacyinventorybillingsystem.service;

import com.fxec.pharmacyinventorybillingsystem.dto.DashboardStats;
import com.fxec.pharmacyinventorybillingsystem.entity.Batch;
import com.fxec.pharmacyinventorybillingsystem.entity.Sale;
import com.fxec.pharmacyinventorybillingsystem.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

@Service
public class DashboardService {

    @Autowired
    private SaleRepository saleRepository;

    @Autowired
    private MedicineRepository medicineRepository;

    @Autowired
    private BatchRepository batchRepository;

    public DashboardStats getDashboardStats() {
        DashboardStats stats = new DashboardStats();
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);

        // Today's sales
        stats.setTodaySales(saleRepository.getTotalSalesAmount(startOfDay, endOfDay));
        stats.setTodayBills(saleRepository.countBySaleDateBetween(startOfDay, endOfDay));

        // Total medicines
        stats.setTotalMedicines(medicineRepository.countByActiveTrue());

        // Expired batches
        List<Batch> expiredBatches = batchRepository
                .findByExpiryDateBeforeAndAvailableQuantityGreaterThan(today, 0);
        stats.setExpiredCount(expiredBatches.size());

        // Expiring soon (within 90 days)
        List<Batch> expiringSoon = batchRepository
                .findByExpiryDateBetweenAndAvailableQuantityGreaterThan(today, today.plusDays(90), 0);
        stats.setExpiringSoonCount(expiringSoon.size());

        // Low stock count
        List<Batch> allBatches = batchRepository.findByAvailableQuantityGreaterThan(0);
        Map<Long, Integer> stockByMedicine = new HashMap<>();
        Map<Long, Integer> reorderByMedicine = new HashMap<>();
        for (Batch b : allBatches) {
            if (b.getExpiryDate().isAfter(today)) {
                stockByMedicine.merge(b.getMedicine().getId(), b.getAvailableQuantity(), Integer::sum);
                reorderByMedicine.putIfAbsent(b.getMedicine().getId(), b.getMedicine().getReorderLevel());
            }
        }
        long lowStockCount = stockByMedicine.entrySet().stream()
                .filter(e -> e.getValue() <= reorderByMedicine.getOrDefault(e.getKey(), 10))
                .count();
        stats.setLowStockCount(lowStockCount);

        // Total stock value
        double totalStockValue = allBatches.stream()
                .filter(b -> b.getExpiryDate().isAfter(today))
                .mapToDouble(b -> b.getAvailableQuantity() * b.getSellingPrice())
                .sum();
        stats.setTotalStockValue(Math.round(totalStockValue * 100.0) / 100.0);

        // Recent sales (last 5)
        List<Sale> recentSalesList = saleRepository.findAllByOrderBySaleDateDesc();
        List<Map<String, Object>> recentSales = new ArrayList<>();
        for (int i = 0; i < Math.min(5, recentSalesList.size()); i++) {
            Sale s = recentSalesList.get(i);
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", s.getId());
            map.put("invoiceNumber", s.getInvoiceNumber());
            map.put("customerName", s.getCustomerName());
            map.put("totalAmount", s.getTotalAmount());
            map.put("paymentMethod", s.getPaymentMethod());
            map.put("saleDate", s.getSaleDate());
            recentSales.add(map);
        }
        stats.setRecentSales(recentSales);

        // Daily sales chart (last 7 days)
        LocalDateTime sevenDaysAgo = today.minusDays(7).atStartOfDay();
        List<Object[]> dailySalesData = saleRepository.getDailySales(sevenDaysAgo, endOfDay);
        List<Map<String, Object>> dailySalesChart = new ArrayList<>();
        for (Object[] row : dailySalesData) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("date", row[0].toString());
            map.put("amount", row[1]);
            dailySalesChart.add(map);
        }
        stats.setDailySalesChart(dailySalesChart);

        // Top selling medicines (last 30 days)
        LocalDateTime thirtyDaysAgo = today.minusDays(30).atStartOfDay();
        List<Object[]> topSellingData = saleRepository.getTopSellingMedicines(thirtyDaysAgo, endOfDay);
        List<Map<String, Object>> topSelling = new ArrayList<>();
        for (int i = 0; i < Math.min(5, topSellingData.size()); i++) {
            Object[] row = topSellingData.get(i);
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("name", row[0]);
            map.put("quantity", row[1]);
            topSelling.add(map);
        }
        stats.setTopSellingMedicines(topSelling);

        // Expiry alerts
        List<Map<String, Object>> expiryAlerts = new ArrayList<>();
        List<Batch> alertBatches = batchRepository
                .findByExpiryDateBetweenAndAvailableQuantityGreaterThan(today, today.plusDays(90), 0);
        for (Batch b : alertBatches) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("medicineName", b.getMedicine().getName());
            map.put("batchNumber", b.getBatchNumber());
            map.put("expiryDate", b.getExpiryDate());
            map.put("availableQuantity", b.getAvailableQuantity());
            long daysUntilExpiry = java.time.temporal.ChronoUnit.DAYS.between(today, b.getExpiryDate());
            map.put("daysUntilExpiry", daysUntilExpiry);
            expiryAlerts.add(map);
        }
        stats.setExpiryAlerts(expiryAlerts);

        // Low stock alerts
        List<Map<String, Object>> lowStockAlerts = new ArrayList<>();
        for (Map.Entry<Long, Integer> entry : stockByMedicine.entrySet()) {
            int reorder = reorderByMedicine.getOrDefault(entry.getKey(), 10);
            if (entry.getValue() <= reorder) {
                allBatches.stream()
                        .filter(b -> b.getMedicine().getId().equals(entry.getKey()))
                        .findFirst()
                        .ifPresent(b -> {
                            Map<String, Object> map = new LinkedHashMap<>();
                            map.put("medicineId", b.getMedicine().getId());
                            map.put("medicineName", b.getMedicine().getName());
                            map.put("currentStock", entry.getValue());
                            map.put("reorderLevel", reorder);
                            lowStockAlerts.add(map);
                        });
            }
        }
        stats.setLowStockAlerts(lowStockAlerts);

        return stats;
    }
}
