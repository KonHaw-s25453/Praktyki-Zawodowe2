CREATE DATABASE IF NOT EXISTS `fundusz_socjalny`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `fundusz_socjalny`;

SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';
SET time_zone = '+00:00';

-- ============================================================
-- 1. Tabele niezależne
-- ============================================================

CREATE TABLE `users` (
  `user_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(100) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `password_hash` VARCHAR(255) DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `is_activated` TINYINT(1) NOT NULL DEFAULT 0,
  `activated_at` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uq_users_username` (`username`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `roles` (
  `role_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `role_code` VARCHAR(50) NOT NULL,
  `role_name` VARCHAR(100) NOT NULL,
  `description` TEXT DEFAULT NULL,
  PRIMARY KEY (`role_id`),
  UNIQUE KEY `uq_roles_role_code` (`role_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `departments` (
  `department_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `department_name` VARCHAR(150) NOT NULL,
  `parent_department_id` BIGINT UNSIGNED DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`department_id`),
  KEY `idx_departments_parent_id` (`parent_department_id`),
  KEY `idx_departments_name` (`department_name`),
  CONSTRAINT `fk_departments_parent`
    FOREIGN KEY (`parent_department_id`)
    REFERENCES `departments` (`department_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `benefit_types` (
  `benefit_type_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `benefit_code` VARCHAR(50) NOT NULL,
  `benefit_name` VARCHAR(150) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`benefit_type_id`),
  UNIQUE KEY `uq_benefit_types_code` (`benefit_code`),
  KEY `idx_benefit_types_name` (`benefit_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `document_types` (
  `document_type_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `document_code` VARCHAR(50) NOT NULL,
  `document_name` VARCHAR(150) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`document_type_id`),
  UNIQUE KEY `uq_document_types_code` (`document_code`),
  KEY `idx_document_types_name` (`document_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 2. Użytkownicy, pracownicy i struktura organizacyjna
-- ============================================================

CREATE TABLE `employees` (
  `employee_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED DEFAULT NULL,
  `first_name` VARCHAR(100) NOT NULL,
  `last_name` VARCHAR(100) NOT NULL,
  `eligibility_category` ENUM('EMPLOYEE','RETIREE','PENSIONER') NOT NULL DEFAULT 'EMPLOYEE',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`employee_id`),
  UNIQUE KEY `uq_employees_user_id` (`user_id`),
  KEY `idx_employees_last_first_name` (`last_name`, `first_name`),
  CONSTRAINT `fk_employees_user`
    FOREIGN KEY (`user_id`)
    REFERENCES `users` (`user_id`)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `user_roles` (
  `user_id` BIGINT UNSIGNED NOT NULL,
  `role_id` BIGINT UNSIGNED NOT NULL,
  `assigned_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `assigned_by` BIGINT UNSIGNED DEFAULT NULL,
  PRIMARY KEY (`user_id`, `role_id`),
  KEY `idx_user_roles_role_id` (`role_id`),
  KEY `idx_user_roles_assigned_by` (`assigned_by`),
  CONSTRAINT `fk_user_roles_assigned_by`
    FOREIGN KEY (`assigned_by`)
    REFERENCES `users` (`user_id`)
    ON DELETE SET NULL,
  CONSTRAINT `fk_user_roles_role`
    FOREIGN KEY (`role_id`)
    REFERENCES `roles` (`role_id`),
  CONSTRAINT `fk_user_roles_user`
    FOREIGN KEY (`user_id`)
    REFERENCES `users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `account_invitations` (
  `invitation_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `token_hash` CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `used_at` DATETIME DEFAULT NULL,
  `revoked_at` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `invited_by` BIGINT UNSIGNED DEFAULT NULL,
  PRIMARY KEY (`invitation_id`),
  UNIQUE KEY `uq_account_invitations_token_hash` (`token_hash`),
  KEY `idx_account_invitations_user_id` (`user_id`),
  KEY `idx_account_invitations_expires_at` (`expires_at`),
  KEY `idx_account_invitations_invited_by` (`invited_by`),
  CONSTRAINT `fk_account_invitations_invited_by`
    FOREIGN KEY (`invited_by`)
    REFERENCES `users` (`user_id`)
    ON DELETE SET NULL,
  CONSTRAINT `fk_account_invitations_user`
    FOREIGN KEY (`user_id`)
    REFERENCES `users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `employee_assignments` (
  `assignment_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `employee_id` BIGINT UNSIGNED NOT NULL,
  `department_id` BIGINT UNSIGNED NOT NULL,
  `position_name` VARCHAR(150) DEFAULT NULL,
  `start_date` DATE NOT NULL,
  `end_date` DATE DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`assignment_id`),
  KEY `idx_employee_assignments_employee` (`employee_id`),
  KEY `idx_employee_assignments_department` (`department_id`),
  KEY `idx_employee_assignments_dates` (`start_date`, `end_date`),
  CONSTRAINT `fk_employee_assignments_department`
    FOREIGN KEY (`department_id`)
    REFERENCES `departments` (`department_id`),
  CONSTRAINT `fk_employee_assignments_employee`
    FOREIGN KEY (`employee_id`)
    REFERENCES `employees` (`employee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 3. Rodzaje świadczeń, okresy, budżety, formularze i dokumenty
-- ============================================================

CREATE TABLE `benefit_periods` (
  `benefit_period_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `benefit_type_id` BIGINT UNSIGNED NOT NULL,
  `period_code` VARCHAR(50) NOT NULL,
  `period_name` VARCHAR(150) NOT NULL,
  `start_date` DATE NOT NULL,
  `end_date` DATE NOT NULL,
  `benefit_date` DATE DEFAULT NULL,
  `application_open_at` DATETIME DEFAULT NULL,
  `application_close_at` DATETIME DEFAULT NULL,
  `period_status` ENUM('DRAFT','OPEN','CLOSED','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`benefit_period_id`),
  UNIQUE KEY `uq_benefit_period_code` (`benefit_type_id`, `period_code`),
  KEY `idx_benefit_period_status` (`period_status`),
  KEY `idx_benefit_period_dates` (`start_date`, `end_date`),
  CONSTRAINT `fk_benefit_periods_type`
    FOREIGN KEY (`benefit_type_id`)
    REFERENCES `benefit_types` (`benefit_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `benefit_budgets` (
  `budget_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `benefit_period_id` BIGINT UNSIGNED NOT NULL,
  `budget_amount` DECIMAL(12,2) NOT NULL,
  `warning_threshold_percent` DECIMAL(5,2) NOT NULL DEFAULT 80.00,
  `notes` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`budget_id`),
  UNIQUE KEY `uq_benefit_budgets_period` (`benefit_period_id`),
  CONSTRAINT `fk_benefit_budgets_period`
    FOREIGN KEY (`benefit_period_id`)
    REFERENCES `benefit_periods` (`benefit_period_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `benefit_form_versions` (
  `form_version_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `benefit_type_id` BIGINT UNSIGNED NOT NULL,
  `version_no` INT UNSIGNED NOT NULL DEFAULT 1,
  `schema_json` LONGTEXT NOT NULL,
  `valid_from` DATE NOT NULL,
  `valid_to` DATE DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_by` BIGINT UNSIGNED DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`form_version_id`),
  UNIQUE KEY `uq_benefit_form_version` (`benefit_type_id`, `version_no`),
  KEY `idx_benefit_form_dates` (`benefit_type_id`, `valid_from`, `valid_to`),
  KEY `fk_benefit_form_versions_user` (`created_by`),
  CONSTRAINT `fk_benefit_form_versions_benefit`
    FOREIGN KEY (`benefit_type_id`)
    REFERENCES `benefit_types` (`benefit_type_id`)
    ON UPDATE CASCADE,
  CONSTRAINT `fk_benefit_form_versions_user`
    FOREIGN KEY (`created_by`)
    REFERENCES `users` (`user_id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `benefit_required_documents` (
  `requirement_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `benefit_type_id` BIGINT UNSIGNED NOT NULL,
  `document_type_id` BIGINT UNSIGNED NOT NULL,
  `version_no` INT UNSIGNED NOT NULL DEFAULT 1,
  `is_required` TINYINT(1) NOT NULL DEFAULT 1,
  `valid_from` DATE NOT NULL,
  `valid_to` DATE DEFAULT NULL,
  `instructions` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`requirement_id`),
  UNIQUE KEY `uq_benefit_document_version` (`benefit_type_id`, `document_type_id`, `version_no`),
  KEY `idx_benefit_required_documents_document` (`document_type_id`),
  KEY `idx_benefit_required_documents_dates` (`valid_from`, `valid_to`),
  CONSTRAINT `fk_benefit_required_documents_benefit`
    FOREIGN KEY (`benefit_type_id`)
    REFERENCES `benefit_types` (`benefit_type_id`),
  CONSTRAINT `fk_benefit_required_documents_document`
    FOREIGN KEY (`document_type_id`)
    REFERENCES `document_types` (`document_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 4. Oświadczenia o sytuacji dochodowej
-- ============================================================

CREATE TABLE `income_declarations` (
  `income_declaration_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `employee_id` BIGINT UNSIGNED NOT NULL,
  `income_basis` ENUM('PREVIOUS_CALENDAR_YEAR','PREVIOUS_MONTH') NOT NULL,
  `reference_period_start` DATE NOT NULL,
  `reference_period_end` DATE NOT NULL,
  `submitted_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `valid_from` DATE NOT NULL,
  `valid_to` DATE DEFAULT NULL,
  `household_size` INT UNSIGNED NOT NULL,
  `declared_income_data` LONGTEXT NOT NULL,
  `calculated_income_per_person` DECIMAL(12,2) DEFAULT NULL,
  `verification_status` ENUM('NOT_REQUESTED','REQUESTED','VERIFIED','REJECTED')
      NOT NULL DEFAULT 'NOT_REQUESTED',
  `verification_requested_at` DATETIME DEFAULT NULL,
  `verification_notes` TEXT DEFAULT NULL,
  `verified_by` BIGINT UNSIGNED DEFAULT NULL,
  `verified_at` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`income_declaration_id`),
  KEY `idx_income_declarations_employee` (`employee_id`),
  KEY `idx_income_declarations_validity` (`valid_from`, `valid_to`),
  KEY `idx_income_declarations_verification` (`verification_status`),
  KEY `idx_income_declarations_verifier` (`verified_by`),
  CONSTRAINT `fk_income_declarations_employee`
    FOREIGN KEY (`employee_id`)
    REFERENCES `employees` (`employee_id`)
    ON UPDATE CASCADE,
  CONSTRAINT `fk_income_declarations_verifier`
    FOREIGN KEY (`verified_by`)
    REFERENCES `users` (`user_id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 5. Wnioski i ich wersje
-- ============================================================

CREATE TABLE `applications` (
  `application_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `employee_id` BIGINT UNSIGNED NOT NULL,
  `benefit_period_id` BIGINT UNSIGNED NOT NULL,
  `income_declaration_id` BIGINT UNSIGNED DEFAULT NULL,
  `current_status` VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `submitted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`application_id`),
  KEY `idx_applications_employee` (`employee_id`),
  KEY `idx_applications_period` (`benefit_period_id`),
  KEY `idx_applications_status` (`current_status`),
  KEY `idx_applications_employee_status` (`employee_id`, `current_status`),
  KEY `idx_applications_income_declaration` (`income_declaration_id`),
  CONSTRAINT `fk_applications_employee`
    FOREIGN KEY (`employee_id`)
    REFERENCES `employees` (`employee_id`)
    ON UPDATE CASCADE,
  CONSTRAINT `fk_applications_period`
    FOREIGN KEY (`benefit_period_id`)
    REFERENCES `benefit_periods` (`benefit_period_id`)
    ON UPDATE CASCADE,
  CONSTRAINT `fk_applications_income_declaration`
    FOREIGN KEY (`income_declaration_id`)
    REFERENCES `income_declarations` (`income_declaration_id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `application_versions` (
  `application_version_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `application_id` BIGINT UNSIGNED NOT NULL,
  `form_version_id` BIGINT UNSIGNED NOT NULL,
  `version_no` INT UNSIGNED NOT NULL,
  `form_data` LONGTEXT NOT NULL,
  `requested_amount` DECIMAL(12,2) DEFAULT NULL,
  `created_by` BIGINT UNSIGNED NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `submitted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`application_version_id`),
  UNIQUE KEY `uq_application_version` (`application_id`, `version_no`),
  KEY `idx_application_versions_form` (`form_version_id`),
  KEY `idx_application_versions_user` (`created_by`),
  CONSTRAINT `fk_application_versions_application`
    FOREIGN KEY (`application_id`)
    REFERENCES `applications` (`application_id`)
    ON UPDATE CASCADE,
  CONSTRAINT `fk_application_versions_form`
    FOREIGN KEY (`form_version_id`)
    REFERENCES `benefit_form_versions` (`form_version_id`)
    ON UPDATE CASCADE,
  CONSTRAINT `fk_application_versions_user`
    FOREIGN KEY (`created_by`)
    REFERENCES `users` (`user_id`)
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 6. Dokumenty przedstawione w związku z wnioskiem
-- ============================================================

CREATE TABLE `application_documents` (
  `application_document_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `application_id` BIGINT UNSIGNED NOT NULL,
  `requirement_id` BIGINT UNSIGNED NOT NULL,
  `document_status` VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  `presentation_type` ENUM('DELIVERED','SHOWN') DEFAULT NULL,
  `presented_at` DATETIME DEFAULT NULL,
  `recorded_by` BIGINT UNSIGNED DEFAULT NULL,
  `verified_at` DATETIME DEFAULT NULL,
  `verified_by` BIGINT UNSIGNED DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`application_document_id`),
  UNIQUE KEY `uq_application_document_requirement` (`application_id`, `requirement_id`),
  KEY `idx_application_documents_status` (`document_status`),
  KEY `idx_application_documents_recorder` (`recorded_by`),
  KEY `idx_application_documents_verifier` (`verified_by`),
  KEY `idx_application_documents_requirement` (`requirement_id`),
  CONSTRAINT `fk_application_documents_application`
    FOREIGN KEY (`application_id`)
    REFERENCES `applications` (`application_id`)
    ON UPDATE CASCADE,
  CONSTRAINT `fk_application_documents_recorder`
    FOREIGN KEY (`recorded_by`)
    REFERENCES `users` (`user_id`)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_application_documents_requirement`
    FOREIGN KEY (`requirement_id`)
    REFERENCES `benefit_required_documents` (`requirement_id`)
    ON UPDATE CASCADE,
  CONSTRAINT `fk_application_documents_verifier`
    FOREIGN KEY (`verified_by`)
    REFERENCES `users` (`user_id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 7. Historia, opinie i decyzje
-- ============================================================

CREATE TABLE `application_history` (
  `history_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `application_id` BIGINT UNSIGNED NOT NULL,
  `operation_type` ENUM(
    'APPLICATION_CREATED',
    'APPLICATION_SUBMITTED',
    'STATUS_CHANGED',
    'DOCUMENT_RECORDED',
    'DOCUMENT_VERIFIED',
    'APPLICATION_REVIEWED',
    'DECISION_RECORDED',
    'AWARDED_AMOUNT_CHANGED'
  ) NOT NULL,
  `previous_status` VARCHAR(30) DEFAULT NULL,
  `new_status` VARCHAR(30) DEFAULT NULL,
  `performed_by` BIGINT UNSIGNED DEFAULT NULL,
  `performed_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `comment` TEXT DEFAULT NULL,
  PRIMARY KEY (`history_id`),
  KEY `idx_application_history_application` (`application_id`, `performed_at`),
  KEY `idx_application_history_user` (`performed_by`),
  CONSTRAINT `fk_application_history_application`
    FOREIGN KEY (`application_id`)
    REFERENCES `applications` (`application_id`)
    ON UPDATE CASCADE,
  CONSTRAINT `fk_application_history_user`
    FOREIGN KEY (`performed_by`)
    REFERENCES `users` (`user_id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `application_reviews` (
  `review_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `application_id` BIGINT UNSIGNED NOT NULL,
  `review_type` ENUM('FORMAL','MERITS','COMMISSION_OPINION') NOT NULL,
  `review_result` ENUM('POSITIVE','NEGATIVE','REQUIRES_COMPLETION','NEUTRAL') NOT NULL,
  `notes` TEXT DEFAULT NULL,
  `reviewed_by` BIGINT UNSIGNED DEFAULT NULL,
  `reviewed_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`review_id`),
  KEY `idx_application_reviews_application` (`application_id`),
  KEY `idx_application_reviews_reviewer` (`reviewed_by`),
  CONSTRAINT `fk_application_reviews_application`
    FOREIGN KEY (`application_id`)
    REFERENCES `applications` (`application_id`)
    ON UPDATE CASCADE,
  CONSTRAINT `fk_application_reviews_reviewer`
    FOREIGN KEY (`reviewed_by`)
    REFERENCES `users` (`user_id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `application_decisions` (
  `decision_id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `application_id` BIGINT UNSIGNED NOT NULL,
  `decision_result` ENUM('APPROVED','REJECTED') NOT NULL,
  `granted_amount` DECIMAL(12,2) DEFAULT NULL,
  `decision_date` DATE NOT NULL,
  `decided_by` BIGINT UNSIGNED DEFAULT NULL,
  `refusal_reason` TEXT DEFAULT NULL,
  `notified_at` DATETIME DEFAULT NULL,
  `reconsideration_received_at` DATETIME DEFAULT NULL,
  `reconsideration_outcome` ENUM('UPHELD','CHANGED','REVOKED') DEFAULT NULL,
  `reconsideration_decided_at` DATETIME DEFAULT NULL,
  `reconsideration_granted_amount` DECIMAL(12,2) DEFAULT NULL,
  `payment_status` ENUM('NOT_APPLICABLE','PENDING','PAID') NOT NULL DEFAULT 'NOT_APPLICABLE',
  `paid_at` DATETIME DEFAULT NULL,
  `loan_interest_rate` DECIMAL(5,2) DEFAULT NULL,
  `loan_repayment_period_months` SMALLINT UNSIGNED DEFAULT NULL,
  `loan_contract_number` VARCHAR(50) DEFAULT NULL,
  `loan_contract_date` DATE DEFAULT NULL,
  `loan_forwarded_at` DATETIME DEFAULT NULL,
  `loan_forwarded_by` BIGINT UNSIGNED DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`decision_id`),
  UNIQUE KEY `uq_application_decisions_application` (`application_id`),
  KEY `idx_application_decisions_decider` (`decided_by`),
  KEY `idx_application_decisions_loan_forwarder` (`loan_forwarded_by`),
  KEY `idx_application_decisions_payment_status` (`payment_status`),
  CONSTRAINT `fk_application_decisions_application`
    FOREIGN KEY (`application_id`)
    REFERENCES `applications` (`application_id`)
    ON UPDATE CASCADE,
  CONSTRAINT `fk_application_decisions_decider`
    FOREIGN KEY (`decided_by`)
    REFERENCES `users` (`user_id`)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_application_decisions_loan_forwarder`
    FOREIGN KEY (`loan_forwarded_by`)
    REFERENCES `users` (`user_id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Koniec definicji schematu.
-- Brak danych startowych (INSERT) jest zamierzony.
-- ============================================================
