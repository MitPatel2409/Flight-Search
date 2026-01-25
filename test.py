"""
Selenium Test Cases for Flight Search Application
Tests 2 Must-Have Features:
1. Airport Autocomplete - Search by city name
2. Sorting - Lowest price should appear first
"""

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options
import time
import re

# Configuration
BASE_URL = "http://localhost:3000"


def setup_driver():
    """Setup Chrome WebDriver"""
    chrome_options = Options()
    # chrome_options.add_argument('--headless')  # Uncomment to run without opening browser
    chrome_options.add_argument('--no-sandbox')
    chrome_options.add_argument('--disable-dev-shm-usage')

    driver = webdriver.Chrome(options=chrome_options)
    driver.maximize_window()
    return driver


def test_airport_autocomplete():
    """
    TEST CASE 1: Airport Autocomplete
    Test that entering a city name shows matching airports
    """
    print("\n" + "=" * 60)
    print("TEST CASE 1: Airport Autocomplete")
    print("=" * 60)

    driver = setup_driver()

    try:
        # Step 1: Navigate to search page
        print("Step 1: Opening search page...")
        driver.get(BASE_URL)
        time.sleep(2)

        # Step 2: Find the "From" airport input field
        print("Step 2: Finding 'From' airport input field...")
        from_input = driver.find_element(By.ID, "departure_id")

        # Step 3: Type a city name (e.g., "New York")
        print("Step 3: Typing 'New York' in the From field...")
        from_input.clear()
        from_input.send_keys("New York")
        time.sleep(3)  # Wait for autocomplete to appear

        # Step 4: Check if autocomplete dropdown appears
        print("Step 4: Checking if autocomplete dropdown appears...")

        # Try to find autocomplete results with different selectors
        autocomplete_found = False
        results = []

        # Try multiple possible selectors
        selectors_to_try = [
            (By.ID, "autocompleteFrom"),
            (By.ID, "autocomplete-from"),
            (By.CLASS_NAME, "autocomplete-results"),
            (By.CSS_SELECTOR, "div[id*='autocomplete']"),
            (By.CSS_SELECTOR, ".autocomplete-item"),
        ]

        for selector_type, selector_value in selectors_to_try:
            try:
                elements = driver.find_elements(selector_type, selector_value)
                if len(elements) > 0 and elements[0].is_displayed():
                    results = elements
                    autocomplete_found = True
                    print(f"   Found autocomplete using: {selector_value}")
                    break
            except:
                continue

        if not autocomplete_found:
            # Try finding any visible div that appeared after typing
            print("   Trying to find any autocomplete results...")
            results = driver.find_elements(By.CSS_SELECTOR, "div.absolute")

        # Step 5: Check if results contain airport codes
        if len(results) > 0:
            print(f"SUCCESS: Found {len(results)} autocomplete elements")
            print(f"   First result text: {results[0].text[:100]}")

            # Check if results contain New York airports
            all_text = " ".join([r.text for r in results])

            if "JFK" in all_text or "New York" in all_text or "LGA" in all_text:
                print("SUCCESS: Results contain New York airport information")

                # Step 6: Try to click on first result
                print("Step 6: Clicking on first result...")
                try:
                    results[0].click()
                    time.sleep(1)

                    # Verify the input field is populated
                    selected_value = from_input.get_attribute("value")
                    if selected_value and len(selected_value) > 0:
                        print(f" SUCCESS: Selected airport: {selected_value}")
                    else:
                        print(" WARNING: Input field not populated after click")
                except Exception as e:
                    print(f" WARNING: Could not click result: {e}")
            else:
                print(" WARNING: Expected New York airports not found in results")
                print(f"   Results text: {all_text[:200]}")
        else:
            print(" FAILED: No autocomplete results found")
            print("   Taking screenshot for debugging...")
            driver.save_screenshot("test1_failed.png")
            print("   Screenshot saved as: test1_failed.png")

    except Exception as e:
        print(f" TEST FAILED: {str(e)}")
        driver.save_screenshot("test1_error.png")

    finally:
        print("\nClosing browser...")
        driver.quit()
        print("Test completed.\n")


def test_price_sorting():
    """
    TEST CASE 2: Price Sorting
    Test that clicking "Cheapest" button sorts flights by lowest price first
    (Uses ROUND TRIP and fills RETURN DATE)
    """
    print("\n" + "=" * 60)
    print("TEST CASE 2: Price Sorting (Lowest Price First - Round Trip)")
    print("=" * 60)

    driver = setup_driver()

    try:
        # Step 1: Navigate to search page
        print("Step 1: Opening search page...")
        driver.get(BASE_URL)
        time.sleep(2)

        # Step 2: Fill in search form
        print("Step 2: Filling in search form (Round Trip)...")

        # From airport
        from_input = driver.find_element(By.ID, "departure_id")
        from_input.clear()
        from_input.send_keys("JFK")
        time.sleep(1)

        # To airport
        to_input = driver.find_element(By.ID, "arrival_id")
        to_input.clear()
        to_input.send_keys("LAX")
        time.sleep(1)

        # Select ROUND TRIP (type = 1)
        print("Step 3: Selecting Round Trip option...")
        try:
            # Click Round Trip radio button
            round_radio = driver.find_element(
                By.CSS_SELECTOR, "input[type='radio'][value='1']"
            )
            driver.execute_script("arguments[0].click();", round_radio)
            time.sleep(1)
            print("   Round Trip selected")
        except:
            print(" WARNING: Could not select Round Trip; continuing anyway")

        # Outbound date - use JavaScript to set value
        print("Step 4: Entering outbound and return dates...")
        date_input = driver.find_element(By.ID, "outbound_date")
        
        # Set date using JavaScript to ensure correct format
        driver.execute_script("arguments[0].value = '2025-12-20';", date_input)
        time.sleep(1)
        print("   Outbound date set: 2025-12-20")

        # RETURN DATE - use JavaScript to set value
        try:
            return_input = driver.find_element(By.ID, "return_date")
            driver.execute_script("arguments[0].value = '2025-12-27';", return_input)
            time.sleep(1)
            print("   Return date set: 2025-12-27")
        except Exception as e:
            print(f" WARNING: Could not set return date: {e}")

        # Submit form
        print("Step 5: Submitting search form...")
        search_button = driver.find_element(By.CSS_SELECTOR, "button[type='submit']")
        search_button.click()

        # Wait for results page to load
        print("Step 6: Waiting for results to load ...")
        wait = WebDriverWait(driver, 3)

        # Try different selectors for flight cards
        flight_cards = []
        selectors_to_try = [
            (By.CLASS_NAME, "flight-card"),
            (By.CSS_SELECTOR, "div[class*='flight-card']"),
            (By.CSS_SELECTOR, "div.bg-white.rounded-lg"),
            (By.XPATH, "//div[contains(@class, 'border') and contains(@class, 'rounded')]"),
        ]

        for selector_type, selector_value in selectors_to_try:
            try:
                wait.until(EC.presence_of_element_located((selector_type, selector_value)))
                cards = driver.find_elements(selector_type, selector_value)
                if len(cards) > 0:
                    flight_cards = cards
                    print(f"   Found {len(flight_cards)} elements using: {selector_value}")
                    break
            except:
                continue

        time.sleep(3)

        if len(flight_cards) == 0:
            print(" FAILED: No flight results found")
            print("   Possible reasons:")
            print("   - Search returned no results")
            print("   - Page structure is different")
            print("   - API error occurred")
            driver.save_screenshot("test2_no_results.png")
            print("   Screenshot saved as: test2_no_results.png")
            
            # Check if there's an error message on the page
            try:
                error_msg = driver.find_element(By.CSS_SELECTOR, ".text-red-600, .error")
                print(f"   Error message found: {error_msg.text}")
            except:
                pass
            
            return

        print(f"Found {len(flight_cards)} flight results")

        # Step 7: Click on "Cheapest" sort button
        print("Step 7: Looking for 'Cheapest' sort button...")

        cheapest_button = None
        button_selectors = [
            (By.XPATH, "//button[contains(text(), 'Cheapest')]"),
            (By.XPATH, "//button[contains(text(), 'cheapest')]"),
            (By.CSS_SELECTOR, "button[onclick*='cheapest']"),
            (By.XPATH, "//button[contains(@onclick, 'cheapest')]"),
        ]

        for selector_type, selector_value in button_selectors:
            try:
                btn = driver.find_element(selector_type, selector_value)
                if btn:
                    cheapest_button = btn
                    print(f"   Found 'Cheapest' button using: {selector_value}")
                    break
            except:
                continue

        if not cheapest_button:
            print(" FAILED: Could not find 'Cheapest' sort button")
            driver.save_screenshot("test2_no_button.png")
            print("   Screenshot saved as: test2_no_button.png")
            return

        print("Step 8: Clicking 'Cheapest' button...")
        cheapest_button.click()
        time.sleep(4)  # Wait for page to reload / re-render

        # Step 9: Get prices after sorting
        print("Step 9: Extracting flight prices...")

        # Re-find flight cards after sort
        flight_cards = driver.find_elements(
            By.CSS_SELECTOR, "div.bg-white.rounded-lg, div[class*='border']"
        )

        prices = []
        for i, card in enumerate(flight_cards[:5]):  # Check first 5 flights
            try:
                price_text = None
                price_selectors = [
                    (By.CSS_SELECTOR, ".text-3xl"),
                    (By.CSS_SELECTOR, ".text-2xl"),
                    (By.XPATH, ".//span[contains(text(), '$')]"),
                    (By.XPATH, ".//*[contains(text(), '$')]"),
                ]

                for sel_type, sel_value in price_selectors:
                    try:
                        price_element = card.find_element(sel_type, sel_value)
                        txt = price_element.text
                        if "$" in txt:
                            price_text = txt
                            break
                    except:
                        continue

                if price_text:
                    # Clean numeric value
                    price_clean = price_text.replace("$", "").replace(",", "").strip()
                    numbers = re.findall(r"\d+\.?\d*", price_clean)
                    if numbers:
                        price = float(numbers[0])
                        prices.append(price)
                        print(f"   Flight {i + 1}: ${price}")
            except Exception as e:
                print(f"   Could not extract price for flight {i + 1}: {e}")

        # Step 10: Verify prices are in ascending order
        print("Step 10: Verifying prices are sorted (lowest first)...")

        if len(prices) >= 2:
            is_sorted = all(prices[i] <= prices[i + 1] for i in range(len(prices) - 1))

            if is_sorted:
                print(" SUCCESS: Prices are sorted correctly (ascending order)!")
                print(f"   Lowest price: ${prices[0]}")
                print(f"   Highest price in sample: ${prices[-1]}")
            else:
                print("FAILED: Prices are NOT sorted correctly")
                print(f"   Expected ascending order, but got: {prices}")
        elif len(prices) == 1:
            print(" WARNING: Only 1 flight found, cannot fully verify sorting")
            print(f"   Price: ${prices[0]}")
        else:
            print(" FAILED: Could not extract any prices")
            driver.save_screenshot("test2_no_prices.png")
            print("   Screenshot saved as: test2_no_prices.png")

    except Exception as e:
        print(f" TEST FAILED: {str(e)}")
        import traceback

        traceback.print_exc()
        driver.save_screenshot("test2_error.png")
        print("   Screenshot saved as: test2_error.png")

    finally:
        print("\nClosing browser...")
        driver.quit()
        print("Test completed.\n")


def run_all_tests():
    """Run all test cases"""
    print("\n" + "=" * 60)
    print("SELENIUM TEST SUITE - Flight Search Application")
    print("=" * 60)
    print(f"Testing URL: {BASE_URL}")
    print("=" * 60)

    # Run Test Case 1
    test_airport_autocomplete()

    # Run Test Case 2
    test_price_sorting()

    print("\n" + "=" * 60)
    print("ALL TESTS COMPLETED")
    print("=" * 60 + "\n")


if __name__ == "__main__":
    print("\n IMPORTANT: Make sure your application is running on http://localhost:3000")
    print("   Start your app with: npm run dev\n")

    input("Press Enter to start tests...")

    run_all_tests()