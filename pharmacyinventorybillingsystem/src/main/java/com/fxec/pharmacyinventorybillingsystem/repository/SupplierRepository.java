package com.fxec.pharmacyinventorybillingsystem.repository;

import com.fxec.pharmacyinventorybillingsystem.entity.Supplier;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SupplierRepository extends JpaRepository<Supplier, Long> {
    List<Supplier> findByNameContainingIgnoreCase(String name);
    List<Supplier> findByActiveTrue();
}
