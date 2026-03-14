<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: sans-serif; font-size: 12px; margin: 20px; }
        .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #333; padding-bottom: 10px; }
        .header h1 { margin: 0; font-size: 20px; }
        .header p { margin: 4px 0; color: #666; }
        .info { margin-bottom: 15px; }
        .info table { width: 100%; }
        .info td { padding: 2px 0; }
        .info .label { font-weight: bold; width: 120px; }
        .items { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
        .items th { background: #333; color: #fff; padding: 8px; text-align: left; }
        .items td { padding: 8px; border-bottom: 1px solid #ddd; }
        .items .right { text-align: right; }
        .total { text-align: right; font-size: 16px; font-weight: bold; border-top: 2px solid #333; padding-top: 10px; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 10px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Restaurant POS</h1>
        <p>Receipt</p>
    </div>

    <div class="info">
        <table>
            <tr><td class="label">Order #</td><td>{{ $order->id }}</td></tr>
            <tr><td class="label">Table</td><td>{{ $order->table->number }}</td></tr>
            <tr><td class="label">Server</td><td>{{ $order->user->name }}</td></tr>
            <tr><td class="label">Date</td><td>{{ $order->created_at->format('d M Y, H:i') }}</td></tr>
        </table>
    </div>

    <table class="items">
        <thead>
            <tr>
                <th>Item</th>
                <th class="right">Qty</th>
                <th class="right">Price</th>
                <th class="right">Subtotal</th>
            </tr>
        </thead>
        <tbody>
            @foreach($order->items as $item)
            <tr>
                <td>{{ $item->menuItem->name }}</td>
                <td class="right">{{ $item->quantity }}</td>
                <td class="right">Rp {{ number_format($item->unit_price, 0, ',', '.') }}</td>
                <td class="right">Rp {{ number_format($item->subtotal, 0, ',', '.') }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="total">
        Total: Rp {{ number_format($order->total_amount, 0, ',', '.') }}
    </div>

    <div class="footer">
        <p>Thank you for dining with us!</p>
        <p>{{ now()->format('d M Y, H:i:s') }}</p>
    </div>
</body>
</html>
