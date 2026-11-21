
import math

# Ask the user to enter the coefficients
a = float(input("Enter the value of a: "))
b = float(input("Enter the value of b: "))
c = float(input("Enter the value of c: "))

# Check whether the equation is quadratic
if a == 0:

    # If a is zero, check whether b is also zero
    if b == 0:

        if c == 0:
            print("Infinite solutions: every value of x is a solution.")
        else:
            print("No solution exists.")

    else:
        # The equation is linear: bx + c = 0
        x = -c / b
        print("This is a linear equation.")
        print("The solution is:", x)

else:
    # Calculate the discriminant
    discriminant = (b ** 2) - (4 * a * c)

    # Condition 1: Discriminant is positive
    if discriminant > 0:
        x1 = (-b + math.sqrt(discriminant)) / (2 * a)
        x2 = (-b - math.sqrt(discriminant)) / (2 * a)

        print("Two distinct real roots exist.")
        print("First root:", x1)
        print("Second root:", x2)

    # Condition 2: Discriminant is zero
    elif discriminant == 0:
        x = -b / (2 * a)

        print("Two equal real roots exist.")
        print("First root:", x)
        print("Second root:", x)

    # Condition 3: Discriminant is negative
    else:
        real_part = -b / (2 * a)
        imaginary_part = math.sqrt(-discriminant) / (2 * abs(a))

        print("Two complex roots exist.")
        print("First root:", real_part, "+", imaginary_part, "i")
        print("Second root:", real_part, "-", imaginary_part, "i")
