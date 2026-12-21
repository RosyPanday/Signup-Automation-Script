import Mailosaur from "mailosaur";

export async function emailCode(sentTo: string, receivedAfter: Date) {
  const client = new Mailosaur(process.env.MAILOSAUR_API_KEY!);
  const message = await client.messages.get(
    process.env.MAILOSAUR_SERVER_ID!,
    { sentTo },
    { receivedAfter, timeout: 90000 },
  );
  const codes = [
    ...(message.text?.codes ?? []),
    ...(message.html?.codes ?? []),
  ];
  const values = new Set(
    codes
      .map((code) => code.value)
      .filter((v): v is string => !!v && /^\d{6}$/.test(v)),
  );
  if (values.size !== 1)
    throw Error("Expected a single six-digit code in the new test email");
  return [...values][0];
}
