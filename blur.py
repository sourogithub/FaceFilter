import os
from PIL import Image, ImageFilter

# --- Configuration ---
# The directory containing the images you want to modify.
# Use '.' to process images in the same directory as the script.
TARGET_DIR = 'my_images' 

# Blur settings
BLUR_BOX_SIZE = 100
BLUR_RADIUS = 15
# --- End Configuration ---

def process_and_overwrite_image(image_path):
    """
    Opens an image, blurs its top-right corner, and saves it by overwriting the original file.
    """
    try:
        # 1. Load the image using a 'with' block to ensure it's properly closed
        with Image.open(image_path) as image:
            # Convert to RGBA to handle different image modes (like PNG transparency) consistently
            
            image = image.convert("RGBA")
            width, height = image.size

            # Safety check: Skip images that are too small
            if width < BLUR_BOX_SIZE or height < BLUR_BOX_SIZE:
                print(f"  -> Skipping '{os.path.basename(image_path)}': Image is too small for a {BLUR_BOX_SIZE}x{BLUR_BOX_SIZE} blur.")
                return "skipped"

            # 2. Define the box for the top-right corner
            left = width - BLUR_BOX_SIZE
            top = 0
            right = width
            bottom = BLUR_BOX_SIZE
            box = (left, top, right, bottom)

            # 3. Crop, blur, and paste back
            corner = image.crop(box)
            blurred_corner = corner.filter(ImageFilter.GaussianBlur(radius=BLUR_RADIUS))
            image.paste(blurred_corner, box)

            # 4. Save the modified image, overwriting the original file
            # This is the key step for in-place modification.
            image.save(image_path)
            return "processed"

    except (IOError, OSError) as e:
        print(f"  -> Error processing '{os.path.basename(image_path)}': Could not read or write file. {e}")
        return "error"
    except Exception as e:
        print(f"  -> An unexpected error occurred with '{os.path.basename(image_path)}': {e}")
        return "error"

def main():
    """
    Main function to find and process images in the target directory.
    """
    print("--- In-Place Image Blurring Script ---")
    TARGET_DIR = "E:\\backup"
    # Check if the target directory exists
    if not os.path.isdir(TARGET_DIR):
        print(f"Error: Target directory '{TARGET_DIR}' not found.")
        print("Please check the TARGET_DIR variable in the script.")
        return

    # --- SAFETY CHECK ---
    print("\n" + "="*50)
    print("⚠️  W A R N I N G  ⚠️")
    print(f"This script will PERMANENTLY overwrite images in the following directory:")
    print(f"  -> '{os.path.abspath(TARGET_DIR)}'")
    print("It is highly recommended to back up this folder first.")
    print("="*50 + "\n")
    
    confirm = input("Type 'yes' to confirm and proceed: ")
    if confirm.lower().strip() != 'yes':
        print("Process cancelled by user.")
        return

    print("\nStarting processing...\n")

    # List of image file extensions to look for
    valid_extensions = ('.png', '.jpg', '.jpeg', '.bmp', '.tiff')
    
    processed_count = 0
    skipped_count = 0
    error_count = 0

    # Loop through all files in the target directory
    for filename in os.listdir(TARGET_DIR):
        if filename.lower().endswith(valid_extensions):
            image_path = os.path.join(TARGET_DIR, filename)
            print(f"Processing '{filename}'...")
            
            result = process_and_overwrite_image(image_path)

            if result == "processed":
                print(f"  -> Success! '{filename}' has been overwritten.")
                processed_count += 1
            elif result == "skipped":
                skipped_count += 1
            else: # 'error'
                error_count += 1

    print("\n--- Process Complete ---")
    print(f"Successfully processed and overwritten: {processed_count} image(s).")
    print(f"Skipped (e.g., too small or non-image): {skipped_count} file(s).")
    print(f"Errors: {error_count} file(s).")


if __name__ == "__main__":
    main()