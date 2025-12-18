import base64
import time


def slow_print(text: str, delay: float = 0.90) -> None:
    """Print a line with a slight delay to simulate chat pacing."""
    print(text)
    time.sleep(delay)


def caesar_decode(ciphertext: str, shift: int) -> str:
    """Decode a Caesar cipher by shifting letters backwards by `shift`."""
    out = []
    for ch in ciphertext:
        if "a" <= ch <= "z":
            out.append(chr((ord(ch) - ord("a") - shift) % 26 + ord("a")))
        elif "A" <= ch <= "Z":
            out.append(chr((ord(ch) - ord("A") - shift) % 26 + ord("A")))
        else:
            out.append(ch)
    return "".join(out)


def base64_decode(ciphertext: str) -> str:
    """Decode a Base64 string into UTF-8 text."""
    raw = base64.b64decode(ciphertext.encode("utf-8"), validate=True)
    return raw.decode("utf-8", errors="strict")


def normalize(s: str) -> str:
    """Normalize student input for forgiving comparison."""
    return " ".join(s.strip().split())


def prompt_command(expected: str) -> None:
    while True:
        cmd = input("> ").strip().lower()
        if cmd == expected:
            return
        print(f"Type '{expected}' to continue.")


def prompt_answer(file_key: str) -> str:
    print(f"Paste the decoded plaintext for {file_key}, then press Enter:")
    return input("> ").strip()


def main() -> None:
    # Hacker persona names
    hacker_a = "NyxRoot"
    hacker_b = "CipherVanta"

    # Conversation intro
    slow_print("=== securelink://ghostrelay ===", 0.6)
    slow_print(f"[{hacker_a}] :: channel handshake OK", 0.5)
    slow_print(f"[{hacker_b}] :: encrypted tunnel stable", 0.5)
    slow_print(f"[{hacker_a}] :: you bring the drops?", 0.5)
    slow_print(f"[{hacker_b}] :: 5 files. mixed encodings. don't open in the clear.", 0.6)
    slow_print(f"[{hacker_a}] :: if anyone grabs this log, they're done.", 0.6)
    slow_print(f"[{hacker_b}] :: ...unless they can decode.", 0.7)
    slow_print("", 0.2)

    # Student onboarding
    print("Welcome, trainee.")
    cybername = ""
    while not cybername:
        cybername = input("Choose your cybername to proceed: ").strip()

    slow_print(f"\n[{hacker_a}] :: new handle detected: {cybername}", 0.5)
    slow_print(f"[{hacker_b}] :: {cybername}... prove you can read what shouldn't be readable.", 0.6)
    slow_print(f"[{hacker_a}] :: pro tip: cyberchef might have all the ingredients you need!!!", 0.8)
    slow_print("", 0.2)

    # Challenge pack: 3 Caesar, 2 Base64
    # Note: keep plaintext simple and unambiguous for easy checking.
    challenges = [
        {
            "file": "file1",
            "type": "caesar",
            "shift": 3,
            "encoded": "Phhw dw grfn dw 9sp ehklqg wkh frog yhqwv.",
            "expected": "Meet at dock at 9pm behind the cold vents.",
        },
        {
            "file": "file2",
            "type": "base64",
            "encoded": "RE9OT1QgVFJVU1QgVEhFIFBVQkxJQyBXSUZJ",
            "expected": "DONOT TRUST THE PUBLIC WIFI",
        },
        {
            "file": "file3",
            "type": "caesar",
            "shift": 5,
            "encoded": "Yjxy nx sty ymj ifbs. Hmfy qtlx lty fqq.",
            "expected": "Test is not the dawn. Chat logs got all.",
        },
        {
            "file": "file4",
            "type": "base64",
            "encoded": "RkxBR3t3aGF0c2FwcF9jdGZfZGVjb2RlcjEwfQ==",
            "expected": "FLAG{whatsapp_ctf_decoder10}",
        },
        {
            "file": "file5",
            "type": "caesar",
            "shift": 7,
            "encoded": "Aopz pz h wylalja. Alza aol jlzzhnl, uva aol wlyzvu.",
            "expected": "This is a project. Test the message, not the person.",
        },
    ]

    # Storage dictionaries
    student_answers: dict[str, str] = {}
    decoded_messages: dict[str, str] = {}  # teacher/reference decode (computed)

    slow_print(f"[{hacker_b}] :: to start, type 'file1'.", 0.5)

    # Progression loop
    for idx, ch in enumerate(challenges):
        file_key = ch["file"]

        if idx == 0:
            prompt_command("file1")
        else:
            slow_print(f"[{hacker_a}] :: type 'next' for the next drop.", 0.4)
            prompt_command("next")

        slow_print(f"\n[{hacker_b}] :: DROP::{file_key}", 0.4)
        slow_print(f"[{hacker_b}] :: encoding = {ch['type']}", 0.4)
        if ch["type"] == "caesar":
            slow_print(f"[{hacker_b}] :: hint = caesar shift {ch['shift']}", 0.4)
        slow_print(f"[{hacker_b}] :: payload =", 0.3)
        print(ch["encoded"])
        slow_print("", 0.2)

        # Compute reference decode (not printed)
        if ch["type"] == "caesar":
            decoded = caesar_decode(ch["encoded"], ch["shift"])
        elif ch["type"] == "base64":
            try:
                decoded = base64_decode(ch["encoded"])
            except Exception:
                decoded = "<decode error>"
        else:
            decoded = "<unknown encoding>"

        decoded_messages[file_key] = decoded

        # Student attempts
        while True:
            ans = prompt_answer(file_key)
            student_answers[file_key] = ans

            if normalize(ans).lower() == normalize(ch["expected"]).lower():
                slow_print(f"[{hacker_a}] :: ✅ clean decode.", 0.5)
                break
            else:
                slow_print(f"[{hacker_b}] :: ❌ wrong plaintext. try again.", 0.5)
                slow_print(f"[{hacker_a}] :: remember: copy exactly. punctuation matters.", 0.6)

    # End screen
    slow_print("\n[system] :: verifying chain...", 0.7)
    slow_print("[system] :: hashes match. access granted.", 0.7)
    slow_print("", 0.2)

    print("==============================================")
    print(f"CONGRATULATIONS, {cybername}. You decoded all 5 messages.")
    print("Your next mission—should you choose to accept—")
    print("join the Nyansapo Boot Camp and improve your skills even better.")
    print("==============================================")

    # If you want to see what the script decoded (for facilitator debugging),
    # uncomment the lines below.
    # print("\n--- facilitator debug: decoded_messages ---")
    # for k, v in decoded_messages.items():
    #     print(k, "=>", v)
    #
    # print("\n--- facilitator debug: student_answers ---")
    # for k, v in student_answers.items():
    #     print(k, "=>", v)


if __name__ == "__main__":
    main()
