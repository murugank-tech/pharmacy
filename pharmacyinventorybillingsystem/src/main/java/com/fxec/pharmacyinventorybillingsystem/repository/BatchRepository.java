package com.fxec.pharmacyinventorybillingsystem.repository;

import com.fxec.pharmacyinventorybillingsystem.entity.Batch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface BatchRepository extends JpaRepository<Batch, Long> {

    List<Batch> findByMedicineId(Long medicineId);

    // FEFO: Find available batches for a medicine, ordered by earliest expiry first
    List<Batch> findByMedicineIdAndAvailableQuantityGreaterThanAndExpiryDateAfterOrderByExpiryDateAsc(
            Long medicineId, int minQuantity, LocalDate date);

    // Expired batches
    List<Batch> findByExpiryDateBeforeAndAvailableQuantityGreaterThan(LocalDate date, int minQuantity);

    // Expiring soon (between today and a future date)
    List<Batch> findByExpiryDateBetweenAndAvailableQuantityGreaterThan(
            LocalDate start, LocalDate end, int minQuantity);

    // Total available stock for a medicine
    @Query("SELECT COALESCE(SUM(b.availableQuantity), 0) FROM Batch b WHERE b.medicine.id = :medicineId AND b.expiryDate > :today")
    int getTotalAvailableStock(@Param("medicineId") Long medicineId, @Param("today") LocalDate today);

    // Count medicines with low stock
    @Query("SELECT COUNT(DISTINCT b.medicine.id) FROM Batch b WHERE b.availableQuantity > 0 GROUP BY b.medicine.id HAVING SUM(b.availableQuantity) <= :threshold")
    List<Long> findLowStockMedicineIds(@Param("threshold") int threshold);

    // All batches with available stock
    List<Batch> findByAvailableQuantityGreaterThan(int minQuantity);
}
