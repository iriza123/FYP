CREATE TABLE lab_staff (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    staff_number VARCHAR(50) UNIQUE NOT NULL,
    department VARCHAR(100),
    specialization VARCHAR(100),
    license_number VARCHAR(100),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_lab_staff_user_id ON lab_staff(user_id);
CREATE INDEX idx_lab_staff_staff_number ON lab_staff(staff_number);
