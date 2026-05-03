$(document).ready(function() {
    // 1. Put the cursor in the name field on load
    $("#name").focus();

    // Function to handle standard blank field validation
    function validateRequired(element) {
        if ($(element).val().trim() === "") {
            $(element).next(".error").text("This field is required.");
            return false;
        } else {
            $(element).next(".error").text("");
            return true;
        }
    }

    // Name, Address, City, Ship Address, Ship City - Required Non-blank
    $("#name, #address, #city, #shipaddr, #shipcity").blur(function() {
        validateRequired(this);
    });

    // Email - Required and Valid Regex
    $("#email").blur(function() {
        const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const val = $(this).val();
        if (val.trim() === "") {
            $("#emailErr").text("Email is required.");
        } else if (!emailReg.test(val)) {
            $("#emailErr").text("Please enter a valid email address.");
        } else {
            $("#emailErr").text("");
        }
    });

    // Zip Codes - Required, Numeric, 5 Characters
    $("#zip, #shipzip").blur(function() {
        const val = $(this).val();
        if (val.trim() === "") {
            $(this).next(".error").text("Zip code is required.");
        } else if (!$.isNumeric(val) || val.length !== 5) {
            $(this).next(".error").text("Must be a 5-digit number.");
        } else {
            $(this).next(".error").text("");
        }
    });

    // --- COPY ADDRESS LOGIC ---

    $("#copy").change(function() {
        if ($(this).is(":checked")) {
            // Copy text fields
            $("#shipaddr").val($("#address").val());
            $("#shipcity").val($("#city").val());
            $("#shipzip").val($("#zip").val());
            
            // Add entry to state dropdown as selected
            $("#shipstate").val($("#state").val());

            // Clear errors on the shipping fields if they were just filled
            $("#shipaddr, #shipcity, #shipzip").next(".error").text("");
        }
    });

    // --- ORDER CALCULATIONS ---

    $(".qty").blur(function() {
        let subtotal = 0;

        // Loop through each quantity input
        $(".qty").each(function() {
            let qtyVal = $(this).val();
            
            // If not numeric, change it to 0
            if (!$.isNumeric(qtyVal) || qtyVal < 0) {
                qtyVal = 0;
                $(this).val(0);
            }

            const id = $(this).attr("id"); // IDs are 1, 2, 3
            const price = parseFloat($("#price" + id).text());
            const lineTotal = price * parseInt(qtyVal);

            // Put total in table cell total1, total2, etc.
            $("#total" + id).text(lineTotal.toFixed(2));
            
            // Add to subtotal
            subtotal += lineTotal;
        });

        // Update Subtotal cell
        $("#subt").text(subtotal.toFixed(2));

        // Calculate Tax (TX: 0.08, others: 0)
        let tax = 0;
        const shipState = $("#shipstate").val();
        if (shipState === "TX") {
            tax = subtotal * 0.08;
        }
        $("#tax").text(tax.toFixed(2));

        // Calculate Shipping
        let shipping = 10.00;
        if (shipState === "TX") {
            shipping = 5.00;
        } else if (shipState === "CA" || shipState === "NY") {
            shipping = 20.00;
        }
        $("#ship").text(shipping.toFixed(2));

        // Calculate and Display Grand Total
        const grandTotal = subtotal + tax + shipping;
        $("#gTotal").text(grandTotal.toFixed(2));
    });

    // --- FORM SUBMISSION ---

    $("#order").submit(function(event) {
        // Re-validate all required fields by triggering blur
        $("input[required]").trigger("blur");

        // Check for any text inside elements with the class "error"
        let hasErrors = false;
        $(".error").each(function() {
            if ($(this).text() !== "") {
                hasErrors = true;
            }
        });

        if (hasErrors) {
            // Cancel submission
            event.preventDefault();
            alert("Please fix the errors in the form before submitting.");
        }
    });
});