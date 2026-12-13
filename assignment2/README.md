# Assignment 2 | Olist delivery and payment decisions

**Emani Koushik Reddy · Roll No. 075024**  
FORE School of Management · PGDM Big Data Analytics

[Read the assignment report](Olist_Analysis_075024.pdf)

## Run in Compass

1. Extract both ZIPs separately. Keep the original CSVs unchanged. Open your existing Compass connection, then Open MongoDB Shell. Type `use bdma_olist` and press Enter. The scripts also select this database explicitly.
2. Open 00_setup.js in Notepad. Copy the entire file into the shell and press Enter. It makes three empty collections. If any counts are nonzero, check the existing collection before importing. Never import the same CSV twice.
3. Refresh the connection in the sidebar. Expand bdma_olist. Click the collection, Documents, Add Data, Import JSON or CSV file. Select the matching CSV and use comma as delimiter, first row as headers and String for every column. Keep all columns. Choose Stop on errors if available. Click Import and wait before proceeding.

| Collection | Original file | Expected rows |
|---|---|---:|
| orders | olist_orders_dataset.csv | 99,441 |
| customers | olist_customers_dataset.csv | 99,441 |
| payments | olist_order_payments_dataset.csv | 103,886 |

4. In the same shell, paste all of 01_check.js. It verifies counts and creates indexes for joins and duplicate prevention. Wait for the delivered count of 40273. If a count or index fails, stop and check the file mapping and types. Do not reimport on top of a partial import.
5. Paste 02_delivery.js, then 03_payments.js separately. Compare results.txt from the local MongoDB run. Save your Atlas outputs. Decimal128 denotes an exact decimal amount. Empty arrays in unmatched checks mean zero cases. Both analysis scripts are read-only.
6. The other six CSVs are unnecessary. Keep passwords, connection strings and original CSVs out of GitHub.

## Source and data model

Olist, Brazilian E-Commerce Public Dataset by Olist (2016-2018), https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce . Educational analysis under CC BY-NC-SA 4.0, https://creativecommons.org/licenses/by-nc-sa/4.0/ . Credit Olist, identify transformations and retain the licence on shared adaptations. Obtain source CSVs separately. These scripts filter and aggregate anonymised data.

All input columns are strings to preserve the CSV. ISO-style timestamps sort chronologically. The analysis converts dates, payment amounts and instalments in the pipeline. Original timestamps are compared as recorded without shifting calendar days. No rows are deleted. Only fields used below are required for the relevant metric.

| Collection and field | Meaning and rule |
|---|---|
| orders.order_id | Unique 32-character order key |
| orders.customer_id | Reference to customers.customer_id, one order-specific buyer record |
| orders.order_status | Lifecycle status. Include delivered only |
| orders.order_purchase_timestamp | Purchase timestamp, YYYY-MM-DD HH:mm:ss |
| orders.order_delivered_customer_date | Arrival timestamp. Missing means unknown, excluded from timing |
| orders.order_estimated_delivery_date | Promised date. Required for timing |
| customers.customer_id | Unique customer record key. Not a persistent shopper identifier |
| customers.customer_state | Two uppercase Brazilian state or federal district letters |
| payments.order_id | Reference to orders.order_id. An order can have multiple payment rows |
| payments.payment_sequential | Sequence within order. Together with order_id identifies a row |
| payments.payment_type | credit_card, debit_card, boleto (payment slip) or voucher. Exclude not_defined |
| payments.payment_value | Positive Brazilian reais (BRL), converted to Decimal128 |
| payments.payment_installments | Integer instalment count. Require at least one. One means a single instalment |

## Checks and cleaning log

The unique indexes succeeded on the three business keys. All payment rows matched an order. The source has two credit card rows with zero instalments and nine non-positive payments, including three not_defined rows and six vouchers. These are full-file checks, not additional deductions from the study period.

Both questions cover purchases from 1 January through 30 June 2018, six complete months with follow-up time before the extract ends. Of 41,187 purchases, 40,273 had delivered status. Exclude the other 914. Use separate eligibility tests because a missing delivery date does not erase the payment.

## 1. Where should the logistics manager investigate delays?

Match delivered purchases, join buyers by customer_id, parse timestamps, require a state and dates in order, then compare arrival and promised calendar days. Delivery on the promised day counts as on time. Group by state. Divide late orders by eligible orders in that state and multiply by 100. The shell displays the five highest rates with at least 500 eligible deliveries. At that floor one reclassification changes a rate by at most 0.2 percentage points. All 27 state or district totals stay visible. This is an operational screen, not a test of statistical significance.

All buyers matched. Three delivered purchases lacked arrival dates. Across 40,270 eligible deliveries, 3,477 were late (8.63%). Sum the state counts to check both totals. Bahia (BA) has the highest rate among qualifying states at 227/1322 or 17.17%. Rio de Janeiro (RJ) has 812/4923 or 16.49%. Start with RJ if the objective is reaching the most delayed orders. Review BA for reliability. Ceara (CE) has 120/494, just below the volume cutoff, so monitor it separately. The data cannot identify carrier fault.

## 2. Which checkout options should the payments manager prioritise by order value?

Join payments to the same delivered purchases. Count payment rows before extracting payment details. Of 40,273 orders, 1,097 had multiple payment rows and 39,176 had one. Exclude the former to avoid attributing mixed payments to one method. Exclude two single card payments with zero recorded instalments. The remaining 39,174 orders paid R$6,260,693.32. A single payment row can still represent multiple card instalments.

Use R$100 as a round planning threshold giving two sizeable groups, not a known change in behaviour. Group by band and method. Below R$100, credit cards account for 13,694 of 18,270 orders (74.95%). At R$100 or more, they account for 16,798 of 20,904 (80.36%). Within card orders only, 6,280/13,694 (45.86%) and 13,455/16,798 (80.10%) used more than one instalment. Show instalment terms clearly for higher-value baskets and test checkout completion. The observed mix excludes multi-payment and unsuccessful purchases and cannot show that instalments cause larger purchases.

The eight method rows reconcile to 39,174 orders and R$6,260,693.32. A separate pass through the original CSVs confirmed the payment total in cents and the 3,477 late deliveries. These historical findings do not establish current market conditions.

AI disclosure — ChatGPT assisted with MongoDB scripts, local testing, data checks and interpretation.
