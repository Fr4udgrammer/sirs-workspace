<!DOCTYPE html>
<html>
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>SIRS Executive Report - #{{ $incident->id }}</title>
    <style>
        @page { margin: 0.5in; }
        body { font-family: 'Helvetica', 'Arial', sans-serif; color: #1e293b; line-height: 1.6; margin: 0; padding: 0; }
        .header-table { width: 100%; border-bottom: 3px solid #4f46e5; padding-bottom: 20px; margin-bottom: 30px; }
        .seal { width: 80px; height: 80px; }
        .agency-name { font-size: 20px; font-weight: 900; color: #1e293b; text-transform: uppercase; letter-spacing: -0.5px; }
        .system-name { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 2px; }
        
        .report-title-box { background: #f8fafc; padding: 15px; border-radius: 8px; margin-bottom: 25px; border: 1px solid #e2e8f0; }
        .report-id { font-size: 10px; font-weight: 800; color: #4f46e5; text-transform: uppercase; }
        .report-title { font-size: 22px; font-weight: 900; color: #0f172a; margin: 5px 0; }
        
        .section { margin-bottom: 30px; }
        .section-header { font-size: 11px; font-weight: 800; text-transform: uppercase; color: #4f46e5; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-bottom: 15px; letter-spacing: 1px; }
        
        .data-grid { width: 100%; border-collapse: collapse; }
        .data-label { font-size: 10px; color: #64748b; text-transform: uppercase; font-weight: 700; }
        .data-value { font-size: 13px; font-weight: 600; color: #1e293b; padding-bottom: 15px; }
        
        .ai-panel { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 20px; margin-top: 10px; }
        .ai-badge { background: #4f46e5; color: white; padding: 3px 8px; border-radius: 99px; font-size: 9px; font-weight: 900; display: inline-block; margin-bottom: 10px; }
        .confidence-meter { height: 6px; background: #dbeafe; border-radius: 3px; margin-top: 8px; position: relative; }
        .confidence-fill { height: 6px; background: #4f46e5; border-radius: 3px; }
        
        .status-badge { padding: 4px 12px; border-radius: 6px; font-size: 10px; font-weight: 800; text-transform: uppercase; display: inline-block; }
        .status-verified { background: #dcfce7; color: #166534; }
        .status-pending { background: #fef3c7; color: #92400e; }
        .status-critical { background: #fee2e2; color: #991b1b; }

        .footer { position: fixed; bottom: -20px; left: 0; right: 0; font-size: 9px; color: #94a3b8; border-top: 1px solid #f1f5f9; padding-top: 10px; text-align: center; }
    </style>
</head>
<body>
    <table class="header-table">
        <tr>
            <td width="90">
                {{-- In production, use public_path() for the seal --}}
                <div style="width: 70px; height: 70px; background: #4f46e5; border-radius: 50%; color: white; text-align: center; line-height: 70px; font-weight: 900; font-size: 24px;">S</div>
            </td>
            <td>
                <div class="agency-name">MDRRMO Tagoloan</div>
                <div class="system-name">Social Welfare Intelligent Reporting System</div>
            </td>
            <td align="right" valign="top">
                <div class="status-badge {{ $incident->status === 'verified' ? 'status-verified' : 'status-pending' }}">
                    {{ $incident->status }}
                </div>
            </td>
        </tr>
    </table>

    <div class="report-title-box">
        <div class="report-id">Internal Intelligence Report #{{ $incident->id }}</div>
        <div class="report-title">{{ $incident->title }}</div>
        <div style="font-size: 12px; color: #64748b;">Filed via SIRS Mobile on {{ $incident->created_at->format('F j, Y \a\t g:i A') }}</div>
    </div>

    <div class="section">
        <div class="section-header">Geospatial Intelligence</div>
        <table class="data-grid">
            <tr>
                <td width="33%">
                    <div class="data-label">Barangay</div>
                    <div class="data-value">{{ $incident->barangay }}</div>
                </td>
                <td width="33%">
                    <div class="data-label">Coordinates</div>
                    <div class="data-value">{{ $incident->lat }}, {{ $incident->lng }}</div>
                </td>
                <td width="33%">
                    <div class="data-label">Priority Level</div>
                    <div class="data-value" style="color: {{ $incident->priority === 'high' ? '#e11d48' : '#1e293b' }}">
                        {{ strtoupper($incident->priority) }}
                    </div>
                </td>
            </tr>
        </table>
    </div>

    <div class="section">
        <div class="section-header">AI-Powered Verification</div>
        @php
            $aiLog = $incident->media->first()?->aiLog;
        @endphp
        
        @if($aiLog)
            <div class="ai-panel">
                <div class="ai-badge">SIRS AI CORE ENGINE</div>
                <table width="100%">
                    <tr>
                        <td width="70%">
                            <div class="data-label">Classification Result</div>
                            <div class="data-value" style="font-size: 18px; color: #4f46e5;">{{ $aiLog->label }}</div>
                        </td>
                        <td width="30%" align="right">
                            <div class="data-label">Confidence Score</div>
                            <div class="data-value" style="font-size: 18px;">{{ number_format($aiLog->confidence * 100, 1) }}%</div>
                        </td>
                    </tr>
                </table>
                <div class="confidence-meter">
                    <div class="confidence-fill" style="width: {{ $aiLog->confidence * 100 }}%"></div>
                </div>
                <div style="font-size: 10px; color: #64748b; margin-top: 10px; font-style: italic;">
                    Analysis completed via EfficientNet-B0 model. Confidence threshold for auto-verification is 85%.
                </div>
            </div>
        @else
            <div style="padding: 15px; border: 1px dashed #cbd5e1; border-radius: 8px; text-align: center; color: #64748b; font-size: 12px;">
                AI Analysis Pending or Not Applicable for this incident type.
            </div>
        @endif
    </div>

    <div class="section">
        <div class="section-header">Incident Description & Narrative</div>
        <div style="font-size: 13px; color: #334155; text-align: justify;">
            {{ $incident->description ?? 'No detailed narrative provided by the reporter.' }}
        </div>
    </div>

    <div class="section">
        <div class="section-header">Chain of Custody (Audit Log)</div>
        <table class="data-grid" style="font-size: 11px;">
            <tr>
                <td class="data-label" style="padding-bottom: 5px;">Action</td>
                <td class="data-label" style="padding-bottom: 5px;">Actor</td>
                <td class="data-label" style="padding-bottom: 5px;">Timestamp</td>
            </tr>
            <tr>
                <td style="padding-bottom: 5px;">Report Submission</td>
                <td style="padding-bottom: 5px;">{{ $incident->user->name }}</td>
                <td style="padding-bottom: 5px;">{{ $incident->created_at }}</td>
            </tr>
            {{-- Add more audit steps dynamically here --}}
        </table>
    </div>

    <div class="footer">
        OFFICIAL DOCUMENT | Tagoloan MDRRMO Smart Incident Reporting System | Confidential Data
    </div>
</body>
</html>
