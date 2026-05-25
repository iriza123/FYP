CREATE TABLE test_orders (
    id BIGSERIAL PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    patient_id BIGINT NOT NULL,
    assigned_technician_id BIGINT,
    test_type VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    priority VARCHAR(20) DEFAULT 'NORMAL',
    notes TEXT,
    scheduled_date TIMESTAMP,
    completed_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_technician_id) REFERENCES lab_staff(id) ON DELETE SET NULL
);

CREATE INDEX idx_test_orders_patient_id ON test_orders(patient_id);
CREATE INDEX idx_test_orders_technician_id ON test_orders(assigned_technician_id);
CREATE INDEX idx_test_orders_status ON test_orders(status);
CREATE INDEX idx_test_orders_order_number ON test_orders(order_number);
