import os
import random

# Path to your main folder (update this)
parent_folder = r"C:\Users\user\Desktop\School\fyear_project\MAIN FOLDER\edugaze-backend\backend\app\students"

# Possible levels
levels = [100, 200, 300, 400]

# Possible programs
programs = ['CPEN', 'BMEN', 'AREN', 'FPEN', 'MTEN']

# Go through each folder in the parent directory
for folder_name in os.listdir(parent_folder):
    folder_path = os.path.join(parent_folder, folder_name)

    # Skip if it's not a directory
    if not os.path.isdir(folder_path):
        continue

    # Generate a random 8-digit number
    random_id = str(random.randint(10000000, 99999999))

    # Randomly assign a level and a program
    level = random.choice(levels)
    program = random.choice(programs)

    # Combine program and level (e.g., CPEN100)
    level_tag = f"{program} {level}"

    # Create new folder name
    new_folder_name = f"{random_id}_{folder_name}_{level_tag}"
    new_folder_path = os.path.join(parent_folder, new_folder_name)

    # Rename the folder
    os.rename(folder_path, new_folder_path)
    print(f"✅ Renamed '{folder_name}' → '{new_folder_name}'")
