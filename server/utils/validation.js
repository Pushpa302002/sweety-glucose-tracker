const validSlots = [
	"Morning fasting",
	"After breakfast",
	"After lunch",
	"After dinner"
];

function validateGlucose(value) {
	if (
		value === undefined ||
		value === null ||
		value === "" ||
		!Number.isInteger(Number(value)) ||
		Number(value) < 40 ||
		Number(value) > 600
	) {
		return "Glucose value must be a whole number between 40 and 600";
	}

	return null;
}

function validateDate(date) {
	if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
		return "Invalid reading date";
	}

	const parsedDate = new Date(date);

	if (
		Number.isNaN(parsedDate.getTime()) ||
		parsedDate.toISOString().slice(0, 10) !== date
	) {
		return "Invalid reading date";
	}

	const today = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Kolkata",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(new Date());

	if (date > today) {
		return "Future dates are not allowed";
	}

	return null;
}

function validateReading(date, slot, glucose) {
	return (
		validateDate(date) ||
		(!validSlots.includes(slot) && "Invalid reading slot") ||
		validateGlucose(glucose) ||
		null
	);
}

module.exports = {
	validSlots,
	validateGlucose,
	validateDate,
	validateReading
};
