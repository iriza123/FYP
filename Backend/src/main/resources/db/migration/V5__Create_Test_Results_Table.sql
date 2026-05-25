CREATE TABLE test_results (
    id BIGSERIAL PRIMARY KEY,
    test_order_id BIGINT NOT NULL,
    test_name VARCHAR(255) NOT NULL,
    result TEXT,
    interpretation TEXT,
    reference_range VARCHAR(255),
    unit VARCHAR(50),
    result_status VARCHAR(50) DEFAULT 'NORMAL',
    file_path VARCHAR(500),
    file_name VARCHAR(255),
    file_type VARCHAR(100),
    is_approved BOOLEAN DEFAULT FALSE,
    approved_by BIGINT,
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (test_order_id) REFERENCES test_orders(id) ON DELETE CASCADE
);

CREATE INDEX idx_test_results_test_order_id ON test_results(test_order_id);
CREATE INDEX idx_test_results_is_approved ON test_results(is_approved);
