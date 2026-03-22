export const MOCK_DATA = {
  Customers: [
    { customer_id: 1, first_name: "John", last_name: "Doe", email: "john.doe@example.com", created_at: "2023-01-15 10:00:00" },
    { customer_id: 2, first_name: "Jane", last_name: "Smith", email: "jane.smith@example.com", created_at: "2023-02-20 11:30:00" },
    { customer_id: 3, first_name: "Alice", last_name: "Johnson", email: "alice.j@example.com", created_at: "2023-03-10 09:15:00" },
    { customer_id: 4, first_name: "Bob", last_name: "Brown", email: "bob.brown@example.com", created_at: "2023-04-05 14:45:00" },
    { customer_id: 5, first_name: "Charlie", last_name: "Davis", email: "charlie.d@example.com", created_at: "2023-05-12 16:20:00" }
  ],
  Transactions: [
    { transaction_id: 101, customer_id: 1, amount: 500.00, transaction_date: "2023-06-01 10:00:00", type: "DEPOSIT" },
    { transaction_id: 102, customer_id: 1, amount: 200.00, transaction_date: "2023-06-05 12:00:00", type: "WITHDRAWAL" },
    { transaction_id: 103, customer_id: 2, amount: 1500.00, transaction_date: "2023-06-10 15:30:00", type: "DEPOSIT" },
    { transaction_id: 104, customer_id: 3, amount: 300.00, transaction_date: "2023-06-15 09:00:00", type: "DEPOSIT" },
    { transaction_id: 105, customer_id: 4, amount: 100.00, transaction_date: "2023-06-20 11:00:00", type: "WITHDRAWAL" },
    { transaction_id: 106, customer_id: 1, amount: 50.00, transaction_date: "2023-06-25 14:00:00", type: "WITHDRAWAL" },
    { transaction_id: 107, customer_id: 2, amount: 250.00, transaction_date: "2023-06-28 16:00:00", type: "WITHDRAWAL" }
  ],
  Loan_Accounts: [
    { loan_id: 1001, customer_id: 1, loan_amount: 5000.00, interest_rate: 5.5, start_date: "2023-01-01" },
    { loan_id: 1002, customer_id: 2, loan_amount: 12000.00, interest_rate: 4.8, start_date: "2023-02-15" },
    { loan_id: 1003, customer_id: 5, loan_amount: 8000.00, interest_rate: 6.2, start_date: "2023-05-20" }
  ]
};
