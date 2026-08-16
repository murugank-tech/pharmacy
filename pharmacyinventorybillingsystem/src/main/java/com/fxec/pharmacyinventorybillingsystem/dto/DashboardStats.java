package com.fxec.pharmacyinventorybillingsystem.dto;

import java.util.List;
import java.util.Map;

public class DashboardStats {
    private double todaySales;
    private long todayBills;
    private long totalMedicines;
    private long lowStockCount;
    private long expiringSoonCount;
    private long expiredCount;
    private double totalStockValue;
    private List<Map<String, Object>> recentSales;
    private List<Map<String, Object>> dailySalesChart;
    private List<Map<String, Object>> topSellingMedicines;
    private List<Map<String, Object>> expiryAlerts;
    private List<Map<String, Object>> lowStockAlerts;

    public DashboardStats() {}

    public double getTodaySales() { return todaySales; }
    public void setTodaySales(double todaySales) { this.todaySales = todaySales; }
    public long getTodayBills() { return todayBills; }
    public void setTodayBills(long todayBills) { this.todayBills = todayBills; }
    public long getTotalMedicines() { return totalMedicines; }
    public void setTotalMedicines(long totalMedicines) { this.totalMedicines = totalMedicines; }
    public long getLowStockCount() { return lowStockCount; }
    public void setLowStockCount(long lowStockCount) { this.lowStockCount = lowStockCount; }
    public long getExpiringSoonCount() { return expiringSoonCount; }
    public void setExpiringSoonCount(long expiringSoonCount) { this.expiringSoonCount = expiringSoonCount; }
    public long getExpiredCount() { return expiredCount; }
    public void setExpiredCount(long expiredCount) { this.expiredCount = expiredCount; }
    public double getTotalStockValue() { return totalStockValue; }
    public void setTotalStockValue(double totalStockValue) { this.totalStockValue = totalStockValue; }
    public List<Map<String, Object>> getRecentSales() { return recentSales; }
    public void setRecentSales(List<Map<String, Object>> recentSales) { this.recentSales = recentSales; }
    public List<Map<String, Object>> getDailySalesChart() { return dailySalesChart; }
    public void setDailySalesChart(List<Map<String, Object>> dailySalesChart) { this.dailySalesChart = dailySalesChart; }
    public List<Map<String, Object>> getTopSellingMedicines() { return topSellingMedicines; }
    public void setTopSellingMedicines(List<Map<String, Object>> topSellingMedicines) { this.topSellingMedicines = topSellingMedicines; }
    public List<Map<String, Object>> getExpiryAlerts() { return expiryAlerts; }
    public void setExpiryAlerts(List<Map<String, Object>> expiryAlerts) { this.expiryAlerts = expiryAlerts; }
    public List<Map<String, Object>> getLowStockAlerts() { return lowStockAlerts; }
    public void setLowStockAlerts(List<Map<String, Object>> lowStockAlerts) { this.lowStockAlerts = lowStockAlerts; }
}
