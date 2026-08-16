package com.fxec.pharmacyinventorybillingsystem.config;

import com.fxec.pharmacyinventorybillingsystem.entity.*;
import com.fxec.pharmacyinventorybillingsystem.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private MedicineRepository medicineRepository;

    @Autowired
    private SupplierRepository supplierRepository;

    @Autowired
    private BatchRepository batchRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Only seed if no users exist (first run)
        if (userRepository.count() > 0) {
            return;
        }

        System.out.println("🌱 Seeding initial data...");

        // === USERS ===
        User admin = new User();
        admin.setUsername("admin");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setFullName("System Administrator");
        admin.setRole(Role.ADMIN);
        admin.setActive(true);
        userRepository.save(admin);

        User pharmacist = new User();
        pharmacist.setUsername("pharmacist");
        pharmacist.setPassword(passwordEncoder.encode("pharma123"));
        pharmacist.setFullName("Dr. Ravi Kumar");
        pharmacist.setRole(Role.PHARMACIST);
        pharmacist.setActive(true);
        userRepository.save(pharmacist);

        // === CATEGORIES ===
        Category antibiotics = categoryRepository.save(new Category("Antibiotics", "Medicines to treat bacterial infections"));
        Category painkillers = categoryRepository.save(new Category("Painkillers", "Pain relief and anti-inflammatory medicines"));
        Category antacids = categoryRepository.save(new Category("Antacids", "Medicines for acidity and gastric issues"));
        Category vitamins = categoryRepository.save(new Category("Vitamins & Supplements", "Nutritional supplements and vitamins"));
        Category antiallergy = categoryRepository.save(new Category("Anti-Allergy", "Medicines for allergies and skin conditions"));
        Category antidiabetic = categoryRepository.save(new Category("Anti-Diabetic", "Medicines for diabetes management"));
        Category cardiac = categoryRepository.save(new Category("Cardiac", "Heart and blood pressure medicines"));
        Category respiratory = categoryRepository.save(new Category("Respiratory", "Cough, cold, and breathing medicines"));

        // === SUPPLIERS ===
        Supplier supplier1 = new Supplier();
        supplier1.setName("Rajesh Pharma");
        supplier1.setCompany("Rajesh Pharmaceutical Distributors");
        supplier1.setPhone("9876543210");
        supplier1.setEmail("rajesh@pharmadist.com");
        supplier1.setAddress("12, Medical Complex, Anna Nagar, Chennai - 600040");
        supplier1 = supplierRepository.save(supplier1);

        Supplier supplier2 = new Supplier();
        supplier2.setName("MedSupply India");
        supplier2.setCompany("MedSupply India Pvt Ltd");
        supplier2.setPhone("9123456789");
        supplier2.setEmail("orders@medsupply.in");
        supplier2.setAddress("45, Pharma Lane, T. Nagar, Chennai - 600017");
        supplier2 = supplierRepository.save(supplier2);

        Supplier supplier3 = new Supplier();
        supplier3.setName("HealthFirst Distributors");
        supplier3.setCompany("HealthFirst Pharma Pvt Ltd");
        supplier3.setPhone("9988776655");
        supplier3.setEmail("supply@healthfirst.com");
        supplier3.setAddress("78, Industrial Estate, Ambattur, Chennai - 600058");
        supplier3 = supplierRepository.save(supplier3);

        // === MEDICINES ===
        Medicine med1 = createMedicine("Paracetamol 500mg", "Paracetamol", painkillers, "Cipla", "Tablet", "500mg", "Strip of 10", 20);
        Medicine med2 = createMedicine("Amoxicillin 500mg", "Amoxicillin", antibiotics, "Sun Pharma", "Capsule", "500mg", "Strip of 10", 15);
        Medicine med3 = createMedicine("Cetirizine 10mg", "Cetirizine", antiallergy, "Dr. Reddy's", "Tablet", "10mg", "Strip of 10", 10);
        Medicine med4 = createMedicine("Pantoprazole 40mg", "Pantoprazole", antacids, "Mankind", "Tablet", "40mg", "Strip of 10", 15);
        Medicine med5 = createMedicine("Metformin 500mg", "Metformin", antidiabetic, "USV", "Tablet", "500mg", "Strip of 10", 20);
        Medicine med6 = createMedicine("Amlodipine 5mg", "Amlodipine", cardiac, "Cipla", "Tablet", "5mg", "Strip of 10", 15);
        Medicine med7 = createMedicine("Azithromycin 500mg", "Azithromycin", antibiotics, "Zydus", "Tablet", "500mg", "Strip of 3", 10);
        Medicine med8 = createMedicine("Vitamin D3 60K", "Cholecalciferol", vitamins, "Mankind", "Capsule", "60000 IU", "Strip of 4", 10);
        Medicine med9 = createMedicine("Montelukast 10mg", "Montelukast", respiratory, "Sun Pharma", "Tablet", "10mg", "Strip of 10", 10);
        Medicine med10 = createMedicine("Ibuprofen 400mg", "Ibuprofen", painkillers, "Cipla", "Tablet", "400mg", "Strip of 10", 15);

        // === BATCHES (with varied expiry dates for realistic demo) ===
        // Paracetamol - 3 batches
        createBatch(med1, supplier1, "PAR-001", LocalDate.of(2025, 6, 1), LocalDate.of(2027, 6, 1), 12.0, 20.0, 200);
        createBatch(med1, supplier1, "PAR-002", LocalDate.of(2026, 1, 15), LocalDate.of(2028, 1, 15), 13.0, 22.0, 150);
        createBatch(med1, supplier2, "PAR-003", LocalDate.of(2026, 7, 1), LocalDate.of(2026, 10, 1), 11.0, 18.0, 50); // expiring soon

        // Amoxicillin - 2 batches
        createBatch(med2, supplier1, "AMX-001", LocalDate.of(2025, 8, 1), LocalDate.of(2027, 2, 1), 65.0, 95.0, 80);
        createBatch(med2, supplier3, "AMX-002", LocalDate.of(2026, 3, 1), LocalDate.of(2028, 3, 1), 70.0, 100.0, 120);

        // Cetirizine - 2 batches (one low stock)
        createBatch(med3, supplier2, "CET-001", LocalDate.of(2025, 11, 1), LocalDate.of(2027, 11, 1), 18.0, 30.0, 100);
        createBatch(med3, supplier2, "CET-002", LocalDate.of(2026, 5, 1), LocalDate.of(2026, 9, 15), 17.0, 28.0, 8); // low stock + expiring soon

        // Pantoprazole
        createBatch(med4, supplier1, "PAN-001", LocalDate.of(2026, 2, 1), LocalDate.of(2028, 2, 1), 35.0, 55.0, 90);

        // Metformin - 2 batches
        createBatch(med5, supplier3, "MET-001", LocalDate.of(2025, 9, 1), LocalDate.of(2027, 9, 1), 22.0, 38.0, 200);
        createBatch(med5, supplier3, "MET-002", LocalDate.of(2026, 4, 1), LocalDate.of(2028, 4, 1), 24.0, 40.0, 100);

        // Amlodipine
        createBatch(med6, supplier1, "AML-001", LocalDate.of(2026, 1, 1), LocalDate.of(2028, 1, 1), 28.0, 45.0, 75);

        // Azithromycin
        createBatch(med7, supplier2, "AZI-001", LocalDate.of(2026, 6, 1), LocalDate.of(2028, 6, 1), 85.0, 130.0, 60);

        // Vitamin D3 (low stock)
        createBatch(med8, supplier3, "VIT-001", LocalDate.of(2026, 3, 1), LocalDate.of(2028, 3, 1), 40.0, 65.0, 5); // very low stock

        // Montelukast
        createBatch(med9, supplier1, "MON-001", LocalDate.of(2026, 5, 1), LocalDate.of(2028, 5, 1), 55.0, 85.0, 70);

        // Ibuprofen (expired batch for demo)
        createBatch(med10, supplier2, "IBU-001", LocalDate.of(2024, 1, 1), LocalDate.of(2026, 1, 1), 15.0, 25.0, 30); // expired
        createBatch(med10, supplier2, "IBU-002", LocalDate.of(2026, 6, 1), LocalDate.of(2028, 6, 1), 18.0, 28.0, 100);

        System.out.println("✅ Seed data created successfully!");
        System.out.println("   Admin login: admin / admin123");
        System.out.println("   Pharmacist login: pharmacist / pharma123");
    }

    private Medicine createMedicine(String name, String genericName, Category category,
                                     String manufacturer, String dosageForm, String strength,
                                     String unit, int reorderLevel) {
        Medicine med = new Medicine();
        med.setName(name);
        med.setGenericName(genericName);
        med.setCategory(category);
        med.setManufacturer(manufacturer);
        med.setDosageForm(dosageForm);
        med.setStrength(strength);
        med.setUnit(unit);
        med.setReorderLevel(reorderLevel);
        med.setPrescriptionRequired(false);
        med.setActive(true);
        return medicineRepository.save(med);
    }

    private void createBatch(Medicine medicine, Supplier supplier, String batchNumber,
                              LocalDate mfgDate, LocalDate expiryDate,
                              double purchasePrice, double sellingPrice, int quantity) {
        Batch batch = new Batch();
        batch.setMedicine(medicine);
        batch.setSupplier(supplier);
        batch.setBatchNumber(batchNumber);
        batch.setMfgDate(mfgDate);
        batch.setExpiryDate(expiryDate);
        batch.setPurchasePrice(purchasePrice);
        batch.setSellingPrice(sellingPrice);
        batch.setQuantity(quantity);
        batch.setAvailableQuantity(quantity);
        batchRepository.save(batch);
    }
}
