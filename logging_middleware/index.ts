export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_URL = process.env.LOG_URL?.trim() || '';

export async function Log(
  stack: string,
  level: LogLevel,
  packageName: string,
  message: string,
): Promise<{ success: boolean; error?: string }> {
  const body = {
    stack,
    level,
    package: packageName,
    message,
    timestamp: new Date().toISOString(),
  };

  if (!LOG_URL) {
    console.warn('LOG_URL is not configured. Logging locally instead of sending to a server.');
    console.log(JSON.stringify(body, null, 2));
    return { success: true };
  }

  try {
    await fetch(LOG_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : String(error) };
  }
}
