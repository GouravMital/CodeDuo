from typing import Any

import yfinance as yf


class YahooFinanceService:
    def quote(self, ticker: str) -> dict[str, Any]:
        symbol = ticker.upper().strip()
        t = yf.Ticker(symbol)
        info = t.fast_info
        return {
            "ticker": symbol,
            "currency": info.get("currency", "USD"),
            "last_price": info.get("last_price"),
            "day_high": info.get("day_high"),
            "day_low": info.get("day_low"),
            "year_high": info.get("year_high"),
            "year_low": info.get("year_low"),
            "market_cap": info.get("market_cap"),
        }

    def history(self, ticker: str, period: str = "1y", interval: str = "1d") -> list[dict[str, Any]]:
        symbol = ticker.upper().strip()
        df = yf.download(symbol, period=period, interval=interval, progress=False, auto_adjust=True)
        if df.empty:
            return []
        rows = []
        for idx, row in df.tail(120).iterrows():
            rows.append(
                {
                    "date": idx.strftime("%Y-%m-%d"),
                    "open": round(float(row["Open"]), 2),
                    "high": round(float(row["High"]), 2),
                    "low": round(float(row["Low"]), 2),
                    "close": round(float(row["Close"]), 2),
                    "volume": int(row["Volume"]),
                }
            )
        return rows
