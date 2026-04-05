CREATE DATABASE IF NOT EXISTS my_pocket
DEFAULT CHARACTER SET utf8mb4
DEFAULT COLLATE utf8mb4_general_ci;

CREATE USER IF NOT EXISTS 'my_pocket_app'@'localhost' IDENTIFIED BY 'ChangeMe123!';
CREATE USER IF NOT EXISTS 'my_pocket_app'@'127.0.0.1' IDENTIFIED BY 'ChangeMe123!';
GRANT ALL PRIVILEGES ON my_pocket.* TO 'my_pocket_app'@'localhost';
GRANT ALL PRIVILEGES ON my_pocket.* TO 'my_pocket_app'@'127.0.0.1';
FLUSH PRIVILEGES;
