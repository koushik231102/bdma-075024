# Assignment 1 | Gym membership receipts

Can we produce a reliable receipt list for October and November 2026, identify UPI payments and show the names behind November receipts?

**Emani Koushik Reddy · Roll No. 075024**  
FORE School of Management · PGDM Big Data Analytics

[Read the report](Gym_Receipts_075024.pdf) · [Course requirements](https://adityadua.com/BDMA/assignments.html#data-quality)

## Run in MongoDB Compass on Windows

1. Sign in at https://cloud.mongodb.com. Select a personal project or create one. Under Clusters, choose Create and select Free. A suitable existing free cluster works too. Skip the sample dataset.
2. Choose Connect, add your current IP and create a database user with readWrite access to bdma_gym. Use the database password, which is separate from your Atlas sign-in. Keep it private.
3. Choose Compass, copy the connection string and paste it in Compass under Add new connection. Supply the database username and password in Authentication if prompted. Connect. Keep credentials out of files and screenshots.
4. In Compass, select >_ Open MongoDB shell on that connection. Type the following command and press Enter.

    use bdma_gym

5. Open each script with Notepad or VS Code. Copy the entire file, paste it into the shell and press Enter. Run one file at a time. Do not paste scripts into the Documents filter or double-click a JS file to run it.
   - 01_create.js creates members and rawPayments. Run once in a fresh database.
   - 02_clean.js checks the raw data, creates payments, fixes the known errors and checks again. A repeat run only checks existing collections.
   - 03_queries.js prints the five answers. Repeat any time.
6. Refresh the sidebar, expand bdma_gym and open payments. Try { method: "UPI" } in the Documents filter. Click Find. Compare with results.txt, captured from a local mongosh run. Save your own run for comparison.

If using standalone mongosh from this folder while already connected, run these commands in order.

    load("01_create.js")
    load("02_clean.js")
    load("03_queries.js")

## Data and model

Original synthetic exercise, manually specified in 01_create.js. No customer records or external data. Six fictional members each have an October payment. Four have valid November payments. Fees are set at INR 1000, 1200 or 1500 per member per month. Dates represent calendar days stored at midnight UTC. Three payment methods are rotated across examples. Four field errors and four extra rows were deliberately added for practice. These are not observed gym errors.

| Collection | One document | Link |
| --- | --- | --- |
| members | One member with an embedded profile | _id identifies a member |
| rawPayments | One original entry, including possible errors | memberId should match members._id |
| payments | One accepted receipt | Same _id as the original entry, unique receipt |

The profile is embedded because its name and area belong to one member and are read together. A member can have many payments. Referencing the member avoids repeating the profile and lets payment history grow independently. See results.txt for sample documents.

## Fields after cleaning

All fields are required. Unknown means the payment method was not recorded. No other missing or null values are valid.

| Field | BSON type | Meaning and allowed values |
| --- | --- | --- |
| members._id | string | Unique member code M01 to M06 |
| profile | object | One nested member profile |
| profile.name | string | Nonempty fictional first name |
| profile.area | string | Saket, Kalkaji or Hauz Khas |
| payment _id | int | Original row number 1 to 14, preserved for tracing |
| receipt | string | Receipt code R01 to R13, unique in payments |
| memberId | string | Existing member code |
| paidOn | date | 1 October through 30 November 2026 UTC |
| amount | int | Positive whole rupees received, excluding refunds |
| method | string | Cash, Card, UPI or Unknown |

## Cleaning and verification

The rules below apply to this fixed sample. Do not reuse the row-specific edits on other data.

| Source row | Issue | Action on working copy |
| --- | --- | --- |
| 3 | Amount stored as text | Keep the value 1200 as an integer |
| 4 | Lowercase upi | Standardise to UPI |
| 5 | Date stored as text | Store the same day as a BSON date |
| 6 | Missing method | Mark Unknown and retain the payment |
| 11 | Same R08 details as row 8 | Keep row 8 only |
| 12 | Negative receipt | Exclude pending review, never assume a positive amount |
| 13 | No member M99 | Exclude until the member can be verified |
| 14 | December date | Exclude from this two-month period |

Each issue occurs once before cleaning and zero times afterwards. The original 14 rows remain available. Four corrections change no counts. Four exclusions leave 10 receipts. The unique index prevents another duplicate receipt in payments.

## Reading the output

1. Asha and Neha live in Saket. Dot notation reads the nested area.
2. Five UPI receipts appear. R05 and R08 are first at INR 1500 each. Receipt code breaks ties.
3. Four receipts fall in November. The upper bound excludes 1 December.
4. The lookup returns Asha, Ravi, Neha and Aman. Four matched receipts agree with query 3.
5. October totals INR 7400 and November INR 4700. Together they agree with the database total of INR 12100.

This small sample demonstrates MongoDB operations. Missing November receipts do not establish that anyone stopped attending or owes money.

AI disclosure — ChatGPT helped design the synthetic data, write and test MongoDB commands, and explain the results.
