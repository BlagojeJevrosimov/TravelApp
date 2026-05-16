CREATE TABLE
    users (
        id UNIQUEIDENTIFIER NOT NULL PRIMARY KEY,
        full_name NVARCHAR (150) NOT NULL,
        email NVARCHAR (255) NOT NULL,
        password_hash NVARCHAR (255) NULL,
        role NVARCHAR (20) NOT NULL,
        auth_provider NVARCHAR (20) NOT NULL,
        external_subject NVARCHAR (255) NULL,
        is_active BIT NOT NULL CONSTRAINT DF_users_is_active DEFAULT 1,
        created_at DATETIME2 NOT NULL,
        updated_at DATETIME2 NOT NULL,
        CONSTRAINT UQ_users_email UNIQUE (email),
        CONSTRAINT CK_users_role CHECK (role IN ('user', 'admin')),
        CONSTRAINT CK_users_auth_provider CHECK (auth_provider IN ('LOCAL', 'LDAP'))
    );

CREATE TABLE
    trips (
        id UNIQUEIDENTIFIER NOT NULL PRIMARY KEY,
        owner_user_id UNIQUEIDENTIFIER NOT NULL,
        name NVARCHAR (150) NOT NULL,
        description NVARCHAR (1000) NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        planned_budget DECIMAL(18, 2) NOT NULL,
        notes NVARCHAR (MAX) NULL,
        created_at DATETIME2 NOT NULL,
        updated_at DATETIME2 NOT NULL,
        CONSTRAINT FK_trips_users FOREIGN KEY (owner_user_id) REFERENCES users (id),
        CONSTRAINT CK_trips_budget CHECK (planned_budget >= 0),
        CONSTRAINT CK_trips_dates CHECK (end_date >= start_date)
    );

CREATE TABLE
    destinations (
        id UNIQUEIDENTIFIER NOT NULL PRIMARY KEY,
        trip_id UNIQUEIDENTIFIER NOT NULL,
        name NVARCHAR (150) NOT NULL,
        location NVARCHAR (255) NOT NULL,
        arrival_date DATE NOT NULL,
        departure_date DATE NOT NULL,
        notes NVARCHAR (1000) NULL,
        created_at DATETIME2 NOT NULL,
        updated_at DATETIME2 NOT NULL,
        CONSTRAINT FK_destinations_trips FOREIGN KEY (trip_id) REFERENCES trips (id) ON DELETE CASCADE,
        CONSTRAINT CK_destinations_dates CHECK (departure_date >= arrival_date)
    );

CREATE TABLE
    activities (
        id UNIQUEIDENTIFIER NOT NULL PRIMARY KEY,
        trip_id UNIQUEIDENTIFIER NOT NULL,
        destination_id UNIQUEIDENTIFIER NULL,
        name NVARCHAR (150) NOT NULL,
        activity_date DATE NOT NULL,
        activity_time TIME NULL,
        location NVARCHAR (255) NOT NULL,
        description NVARCHAR (1000) NULL,
        estimated_cost DECIMAL(18, 2) NOT NULL,
        status NVARCHAR (20) NOT NULL,
        created_at DATETIME2 NOT NULL,
        updated_at DATETIME2 NOT NULL,
        CONSTRAINT FK_activities_trips FOREIGN KEY (trip_id) REFERENCES trips (id) ON DELETE CASCADE,
        CONSTRAINT FK_activities_destinations FOREIGN KEY (destination_id) REFERENCES destinations (id),
        CONSTRAINT CK_activities_cost CHECK (estimated_cost >= 0),
        CONSTRAINT CK_activities_status CHECK (
            status IN ('planned', 'reserved', 'completed', 'cancelled')
        )
    );

CREATE TABLE
    checklist_items (
        id UNIQUEIDENTIFIER NOT NULL PRIMARY KEY,
        trip_id UNIQUEIDENTIFIER NOT NULL,
        title NVARCHAR (200) NOT NULL,
        is_completed BIT NOT NULL CONSTRAINT DF_checklist_is_completed DEFAULT 0,
        created_at DATETIME2 NOT NULL,
        updated_at DATETIME2 NOT NULL,
        CONSTRAINT FK_checklist_items_trips FOREIGN KEY (trip_id) REFERENCES trips (id) ON DELETE CASCADE
    );

CREATE TABLE
    expenses (
        id UNIQUEIDENTIFIER NOT NULL PRIMARY KEY,
        trip_id UNIQUEIDENTIFIER NOT NULL,
        title NVARCHAR (150) NOT NULL,
        category NVARCHAR (50) NOT NULL,
        amount DECIMAL(18, 2) NOT NULL,
        expense_date DATE NOT NULL,
        description NVARCHAR (1000) NULL,
        created_at DATETIME2 NOT NULL,
        updated_at DATETIME2 NOT NULL,
        CONSTRAINT FK_expenses_trips FOREIGN KEY (trip_id) REFERENCES trips (id) ON DELETE CASCADE,
        CONSTRAINT CK_expenses_amount CHECK (amount >= 0)
    );

CREATE TABLE
    share_links (
        id UNIQUEIDENTIFIER NOT NULL PRIMARY KEY,
        trip_id UNIQUEIDENTIFIER NOT NULL,
        created_by_user_id UNIQUEIDENTIFIER NOT NULL,
        permission NVARCHAR (10) NOT NULL,
        token_hash NVARCHAR (255) NOT NULL,
        expires_at DATETIME2 NOT NULL,
        revoked_at DATETIME2 NULL,
        created_at DATETIME2 NOT NULL,
        CONSTRAINT FK_share_links_trips FOREIGN KEY (trip_id) REFERENCES trips (id) ON DELETE CASCADE,
        CONSTRAINT FK_share_links_users FOREIGN KEY (created_by_user_id) REFERENCES users (id),
        CONSTRAINT CK_share_links_permission CHECK (permission IN ('view', 'edit'))
    );

CREATE INDEX IX_trips_owner_user_id_start_date ON trips (owner_user_id, start_date);

CREATE INDEX IX_destinations_trip_id_arrival_date ON destinations (trip_id, arrival_date);

CREATE INDEX IX_activities_trip_id_activity_date ON activities (trip_id, activity_date);

CREATE INDEX IX_expenses_trip_id_expense_date ON expenses (trip_id, expense_date);

CREATE INDEX IX_share_links_trip_id_expires_at ON share_links (trip_id, expires_at);