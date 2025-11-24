import pandas as pd
import os

# Convert Excel files to CSV
def convert_excel_to_csv():
    source_dir = r"C:\Users\Admin\OneDrive\Desktop\dataset"
    target_dir = r"C:\Users\Admin\CascadeProjects\food-supply-chain\data"
    
    excel_files = [
        "supermarket_A_bangalore.xlsx",
        "supermarket_B_bangalore.xlsx"
    ]
    
    for file in excel_files:
        source_path = os.path.join(source_dir, file)
        csv_name = file.replace('.xlsx', '.csv')
        target_path = os.path.join(target_dir, csv_name)
        
        try:
            # Read Excel file
            df = pd.read_excel(source_path)
            # Save as CSV
            df.to_csv(target_path, index=False)
            print(f"Converted {file} to {csv_name}")
        except Exception as e:
            print(f"Error converting {file}: {e}")

if __name__ == "__main__":
    convert_excel_to_csv()
