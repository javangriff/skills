import csv
import smtplib
from dataclasses import dataclass
from email.message import EmailMessage

SMTP_HOST = "smtp.internal"
GST_RATE = 0.1
REPORT_SENDER = "billing@example.com"


@dataclass
class InvoiceLine:
    customer: str
    description: str
    amount_cents: int


def render_subject(customer):
    return f"Your invoice summary, {customer}"


def parse_amount(raw):
    return int(round(float(raw.replace("$", "").replace(",", "")) * 100))


def send_email(to, subject, body):
    msg = EmailMessage()
    msg["From"] = REPORT_SENDER
    msg["To"] = to
    msg["Subject"] = subject
    msg.set_content(body)
    with smtplib.SMTP(SMTP_HOST) as smtp:
        smtp.send_message(msg)


def total_with_gst(lines):
    subtotal = sum(line.amount_cents for line in lines)
    return subtotal + round(subtotal * GST_RATE)


def read_lines(path):
    with open(path, newline="") as f:
        return [
            InvoiceLine(row["customer"], row["description"], parse_amount(row["amount"]))
            for row in csv.DictReader(f)
        ]


def render_body(lines):
    rows = "\n".join(f"  {line.description}: ${line.amount_cents / 100:.2f}" for line in lines)
    return f"{rows}\n\nTotal (inc. GST): ${total_with_gst(lines) / 100:.2f}"


def group_by_customer(lines):
    grouped = {}
    for line in lines:
        grouped.setdefault(line.customer, []).append(line)
    return grouped


def send_reports(path, address_book):
    for customer, lines in group_by_customer(read_lines(path)).items():
        send_email(address_book[customer], render_subject(customer), render_body(lines))
