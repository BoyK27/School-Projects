# ============================================================
# PYTHON BASICS + QUADRATIC EQUATION SOLVER
# Solves: ax² + bx + c = 0
# Handles both REAL and COMPLEX roots
# ============================================================

# --- 1. IMPORTING LIBRARIES ---
# 'cmath' is Python's complex math module.
# Unlike the regular 'math' module, cmath handles square roots
# of negative numbers, which gives us complex (imaginary) roots.
import cmath


# --- 2. DEFINING A FUNCTION ---
# 'def' is the keyword to define a function.
# 'solve_quadratic' is the function name (we choose this).
# (a, b, c) are the PARAMETERS — the values the function expects
# when called. They map to the coefficients in ax² + bx + c = 0.
def solve_quadratic(a, b, c):
    """
    Solves the quadratic equation ax² + bx + c = 0.

    Parameters:
        a (float): Coefficient of x²  — must not be 0
        b (float): Coefficient of x
        c (float): Constant term

    Returns:
        A tuple (root1, root2) — can be real or complex numbers.
    """

    # --- 3. GUARD CLAUSE (if-statement) ---
    # If 'a' is 0, the equation is LINEAR (bx + c = 0), not quadratic.
    # We raise a ValueError to warn the user early.
    if a == 0:
        raise ValueError("Coefficient 'a' cannot be zero — that's not a quadratic equation!")

    # --- 4. COMPUTING THE DISCRIMINANT ---
    # The discriminant (Δ) tells us what kind of roots we'll get:
    #   Δ > 0  →  Two distinct REAL roots
    #   Δ = 0  →  One repeated REAL root
    #   Δ < 0  →  Two COMPLEX (imaginary) roots
    #
    # Formula: Δ = b² - 4ac
    # '**' is Python's exponentiation operator (b ** 2 means b²)
    discriminant = (b ** 2) - (4 * a * c)

    # --- 5. USING cmath.sqrt() ---
    # cmath.sqrt() can handle NEGATIVE numbers (returns a complex result).
    # Regular math.sqrt() would CRASH on a negative discriminant.
    sqrt_discriminant = cmath.sqrt(discriminant)

    # --- 6. APPLYING THE QUADRATIC FORMULA ---
    # The quadratic formula:
    #   x = (-b ± √Δ) / (2a)
    #
    # '+' gives root1, '-' gives root2
    root1 = (-b + sqrt_discriminant) / (2 * a)
    root2 = (-b - sqrt_discriminant) / (2 * a)

    # --- 7. RETURNING MULTIPLE VALUES ---
    # Python functions can return multiple values as a TUPLE.
    # A tuple is written with parentheses: (value1, value2)
    return (root1, root2)


# --- 8. HELPER FUNCTION: FORMATTING OUTPUT ---
# This function makes the roots look clean when printed.
# 'round()' limits decimal places to avoid long floats like 1.9999999
def format_root(root):
    """Formats a root: shows as real number if imaginary part is 0."""

    # '.imag' accesses the imaginary part of a complex number
    # '.real' accesses the real part
    if root.imag == 0:
        # If there's no imaginary part, just show the real number
        return round(root.real, 4)
    else:
        # Otherwise, show the full complex number rounded nicely
        real_part = round(root.real, 4)
        imag_part = round(root.imag, 4)
        return f"{real_part} + {imag_part}i"


# --- 9. THE MAIN PROGRAM BLOCK ---
# 'if __name__ == "__main__":' ensures this code ONLY runs
# when you execute this file directly — NOT when it's imported
# as a module by another script. It's a Python best practice.
if __name__ == "__main__":

    print("=" * 50)
    print("   QUADRATIC EQUATION SOLVER: ax² + bx + c = 0")
    print("=" * 50)

    # --- 10. GETTING USER INPUT ---
    # 'input()' reads text typed by the user.
    # 'float()' converts that text (a string) into a decimal number.
    # Without float(), Python would treat "3" as the TEXT "3", not the NUMBER 3.
    print("\nEnter the coefficients:")
    a = float(input("  a (x² coefficient): "))
    b = float(input("  b (x  coefficient): "))
    c = float(input("  c (constant term) : "))

    # --- 11. TRY / EXCEPT — ERROR HANDLING ---
    # 'try' attempts to run the code inside it.
    # 'except' catches any errors so the program doesn't crash rudely.
    try:
        root1, root2 = solve_quadratic(a, b, c)

        # Compute discriminant again just to report the type of roots
        discriminant = (b ** 2) - (4 * a * c)

        print(f"\nEquation: ({a})x² + ({b})x + ({c}) = 0")
        print(f"Discriminant (Δ): {discriminant}")

        # --- 12. CONDITIONAL LOGIC: if / elif / else ---
        if discriminant > 0:
            print("Root Type: Two distinct REAL roots")
        elif discriminant == 0:
            print("Root Type: One repeated REAL root")
        else:
            print("Root Type: Two COMPLEX (imaginary) roots")

        # --- 13. F-STRINGS (formatted strings) ---
        # f"..." lets you embed variables directly inside a string using {}.
        # This is the modern, clean way to build strings in Python 3.6+.
        print(f"\n  Root 1 (x₁) = {format_root(root1)}")
        print(f"  Root 2 (x₂) = {format_root(root2)}")
        print("=" * 50)

    except ValueError as e:
        # 'e' holds the error message we wrote in the guard clause
        print(f"\n[ERROR] {e}")

