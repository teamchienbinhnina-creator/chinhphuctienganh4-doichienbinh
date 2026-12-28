import { clearCachedGmailAccessToken } from './firebase';
import { sanitizeSupportContactUrl } from '../types/admin';
import { inferGradesFromClassName, type GradeLevel } from '../types/curriculum';

export interface ApprovalEmailInput {
  fullName: string;
  className: string;
  email: string;
  allowedGrades?: GradeLevel[];
  registeredAtMs: number;
  expiresAtMs: number;
  maxDevices: 1 | 2;
  appUrl?: string;
  supportContactUrl?: string;
  supportContactLabel?: string;
}

export interface ApprovalEmailDraft {
  to: string;
  subject: string;
  plainText: string;
  htmlBody: string;
  registeredDateVi: string;
  expiresDateVi: string;
  appUrl: string;
  ctaButtonLabel: string;
  gradeLabel: string;
}

function formatStudentClassDisplay(rawClass: string, defaultGrade: GradeLevel): string {
  const trimmed = (rawClass || '').trim();
  if (!trimmed) return `Lớp ${defaultGrade}`;
  if (/^lớp\b/i.test(trimmed)) return trimmed;
  return `Lớp ${trimmed}`;
}

/**
 * Computes exact +1 calendar year from the registration timestamp,
 * ending at 23:59:59.999 of that date ("Đến hết ngày DD/MM/YYYY").
 */
export function addOneYearFromMs(baseMs: number): number {
  const safeBase = Number.isFinite(baseMs) && baseMs > 0 ? baseMs : Date.now();
  const d = new Date(safeBase);
  d.setFullYear(d.getFullYear() + 1);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

export function formatDateVi(ms: number): string {
  try {
    const d = new Date(ms);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  } catch {
    return '—';
  }
}

export function getDefaultStudyUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'https://tienganh45.web.app';
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function utf8ToBase64Url(str: string): string {
  return utf8ToBase64(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function buildApprovalEmailDraft(input: ApprovalEmailInput): ApprovalEmailDraft {
  const effectiveGrades: GradeLevel[] =
    Array.isArray(input.allowedGrades) && input.allowedGrades.length > 0
      ? input.allowedGrades
      : inferGradesFromClassName(input.className);
  const hasG4 = effectiveGrades.includes(4);
  const hasG5 = effectiveGrades.includes(5);
  const isGrade5Only = hasG5 && !hasG4;
  const isBothGrades = hasG4 && hasG5;

  const defaultGrade: GradeLevel = isGrade5Only
    ? 5
    : isBothGrades && /^\s*(lớp\s*)?5\b/i.test(input.className || '')
      ? 5
      : 4;

  const gradeShort = isGrade5Only
    ? 'Tiếng Anh 5'
    : isBothGrades
      ? 'Tiếng Anh 4 & 5'
      : 'Tiếng Anh 4';
  const gradeSystemName = isGrade5Only
    ? 'Tiếng Anh Lớp 5 – Global Success'
    : isBothGrades
      ? 'Tiếng Anh Lớp 4 & 5 – Global Success'
      : 'Tiếng Anh Lớp 4 – Global Success';
  const bannerTitle = isGrade5Only
    ? 'ĐỘI CHIẾN BINH · TIẾNG ANH LỚP 5'
    : isBothGrades
      ? 'ĐỘI CHIẾN BINH · TIẾNG ANH LỚP 4 & 5'
      : 'ĐỘI CHIẾN BINH · TIẾNG ANH LỚP 4';
  const ctaButtonLabel = isGrade5Only
    ? 'VÀO LỚP HỌC TIẾNG ANH 5 NGAY'
    : isBothGrades
      ? 'VÀO LỚP HỌC TIẾNG ANH 4 & 5 NGAY'
      : 'VÀO LỚP HỌC TIẾNG ANH 4 NGAY';

  const headerBg = isGrade5Only ? '#0f3d38' : '#0f1e3f';
  const headingColor = isGrade5Only ? '#0f3d38' : '#0f1e3f';
  const ctaBg = isGrade5Only ? '#0d9488' : '#0284c7';
  const linkColor = isGrade5Only ? '#0f766e' : '#0369a1';
  const guideBg = isGrade5Only ? '#f0fdfa' : '#eff6ff';
  const guideBorder = isGrade5Only ? '#0d9488' : '#0284c7';
  const supportBg = isGrade5Only ? '#f0fdfa' : '#f0f9ff';
  const supportBorder = isGrade5Only ? '#99f6e4' : '#bae6fd';

  const safeName = (input.fullName || input.email).trim();
  const classDisplay = formatStudentClassDisplay(input.className, defaultGrade);
  const safeEmail = input.email.trim().toLowerCase();
  const maxDevices: 1 | 2 = input.maxDevices === 1 ? 1 : 2;
  const registeredDateVi = formatDateVi(input.registeredAtMs);
  const expiresDateVi = formatDateVi(input.expiresAtMs);
  const appUrl = (input.appUrl || getDefaultStudyUrl()).trim();
  const safeSupportUrl = sanitizeSupportContactUrl(input.supportContactUrl || '');
  const safeSupportLabel =
    (input.supportContactLabel || 'Nhắn Admin Đội Chiến binh').trim() ||
    'Nhắn Admin Đội Chiến binh';

  const deviceDetailNote =
    maxDevices === 2
      ? 'Tối đa 2 thiết bị (điện thoại và máy tính)'
      : 'Tối đa 1 thiết bị';

  const subject = `[Đội chiến binh] Chúc mừng! Tài khoản học ${gradeShort} - của em ${safeName} đã được duyệt`;

  const plainTextLines = [
    `Chào Quý Phụ huynh và em ${safeName},`,
    '',
    `Tài khoản học tập trên hệ thống ${gradeSystemName} của em đã được Admin Đội chiến binh duyệt thành công và sẵn sàng vào học ngay hôm nay!`,
    '',
    'Thông tin tài khoản của em:',
    `- Họ và tên: ${safeName} (${classDisplay})`,
    `- Chương trình học: ${gradeSystemName}`,
    `- Email đăng nhập (Google): ${safeEmail}`,
    '- Trạng thái: Đã kích hoạt',
    `- Ngày đăng ký: ${registeredDateVi}`,
    `- Thời hạn sử dụng (1 năm): Đến hết ngày ${expiresDateVi}`,
    `- Giới hạn thiết bị: ${deviceDetailNote}`,
    '',
    'Vào học ngay tại đây:',
    `👉 ${ctaButtonLabel}: ${appUrl}`,
    '',
    'Hướng dẫn đăng nhập nhanh:',
    '1. Mở đường dẫn lớp học phía trên.',
    `2. Bấm nút "Đăng nhập bằng Google" và chọn đúng email ${safeEmail}.`,
    '3. Bắt đầu ôn luyện và tham gia các Trò chơi và Đấu trường Boss!',
    '',
    `Lưu ý nhỏ: Để đảm bảo quyền lợi học tập, mỗi tài khoản chỉ sử dụng trên tối đa ${maxDevices} thiết bị cố định (học 1 máy tại một thời điểm) và vui lòng không chia sẻ tài khoản cho người khác. Nếu gia đình thay đổi điện thoại hoặc máy tính mới, hãy nhắn tin cho Admin Đội Chiến binh để được hỗ trợ gỡ thiết bị cũ.`,
  ];

  if (safeSupportUrl) {
    plainTextLines.push('', `Kênh hỗ trợ (${safeSupportLabel}): ${safeSupportUrl}`);
  }

  plainTextLines.push(
    '',
    'Chúc em học thật vui, chăm ngoan và đạt điểm 10 môn Tiếng Anh!',
    '',
    'Trân trọng,',
    'Admin Đội Chiến binh'
  );

  const plainText = plainTextLines.join('\n');

  const hName = escapeHtml(safeName);
  const hClassDisplay = escapeHtml(classDisplay);
  const hGradeSystemName = escapeHtml(gradeSystemName);
  const hBannerTitle = escapeHtml(bannerTitle);
  const hCtaButtonLabel = escapeHtml(ctaButtonLabel);
  const hEmail = escapeHtml(safeEmail);
  const hUrl = escapeHtml(appUrl);
  const hSupportUrl = safeSupportUrl ? escapeHtml(safeSupportUrl) : '';
  const hSupportLabel = escapeHtml(safeSupportLabel);

  const supportHtmlBlock = hSupportUrl
    ? `
        <p style="margin:0 0 16px;font-size:13.5px;color:#0f172a;background-color:${supportBg};border:1px solid ${supportBorder};border-radius:10px;padding:12px 14px;">
          <strong>Kênh hỗ trợ Admin:</strong>
          <a href="${hSupportUrl}" target="_blank" rel="noopener noreferrer" style="color:${ctaBg};font-weight:bold;text-decoration:underline;margin-left:4px;">${hSupportLabel}</a>
        </p>`
    : '';

  const htmlBody = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:20px;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#1e293b;line-height:1.65;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #cbd5e1;">
    <tr>
      <td style="background-color:${headerBg};padding:24px 28px;text-align:center;">
        <div style="font-size:13px;font-weight:bold;letter-spacing:0.8px;color:#fcd34d;text-transform:uppercase;">${hBannerTitle}</div>
        <h1 style="margin:8px 0 0;font-size:22px;color:#ffffff;line-height:1.35;">Chúc mừng! Tài khoản học tập đã được duyệt</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:26px 28px;font-size:15px;">
        <p style="margin:0 0 14px;">Chào Quý Phụ huynh và em <strong>${hName}</strong>,</p>
        <p style="margin:0 0 18px;">
          Tài khoản học tập trên hệ thống <strong>${hGradeSystemName}</strong> của em đã được <strong>Admin Đội chiến binh</strong> duyệt thành công và sẵn sàng vào học ngay hôm nay!
        </p>

        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;margin:0 0 20px;">
          <tr>
            <td style="padding:16px 18px;">
              <div style="font-size:14px;font-weight:bold;color:${headingColor};margin-bottom:10px;text-transform:uppercase;">Thông tin tài khoản của em</div>
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="font-size:14px;color:#334155;">
                <tr>
                  <td style="padding:5px 0;width:44%;color:#475569;"><strong>Họ và tên:</strong></td>
                  <td style="padding:5px 0;color:#0f172a;"><strong>${hName}</strong> (${hClassDisplay})</td>
                </tr>
                <tr>
                  <td style="padding:5px 0;color:#475569;"><strong>Chương trình học:</strong></td>
                  <td style="padding:5px 0;color:${headingColor};"><strong>${hGradeSystemName}</strong></td>
                </tr>
                <tr>
                  <td style="padding:5px 0;color:#475569;"><strong>Email đăng nhập (Google):</strong></td>
                  <td style="padding:5px 0;color:${linkColor};"><strong>${hEmail}</strong></td>
                </tr>
                <tr>
                  <td style="padding:5px 0;color:#475569;"><strong>Trạng thái:</strong></td>
                  <td style="padding:5px 0;color:#047857;"><strong>Đã kích hoạt</strong></td>
                </tr>
                <tr>
                  <td style="padding:5px 0;color:#475569;"><strong>Ngày đăng ký:</strong></td>
                  <td style="padding:5px 0;color:#0f172a;">${escapeHtml(registeredDateVi)}</td>
                </tr>
                <tr>
                  <td style="padding:5px 0;color:#475569;"><strong>Thời hạn sử dụng (1 năm):</strong></td>
                  <td style="padding:5px 0;color:#b45309;"><strong>Đến hết ngày ${escapeHtml(expiresDateVi)}</strong></td>
                </tr>
                <tr>
                  <td style="padding:5px 0;color:#475569;"><strong>Giới hạn thiết bị:</strong></td>
                  <td style="padding:5px 0;color:#0f172a;"><strong>${escapeHtml(deviceDetailNote)}</strong></td>
                </tr>
              </table>
            </td>
          </tr>
        </table>

        <div style="text-align:center;margin:22px 0;">
          <div style="font-size:14px;font-weight:bold;color:#334155;margin-bottom:10px;">Vào học ngay tại đây:</div>
          <a href="${hUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:${ctaBg};color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:13px 26px;border-radius:12px;">
            👉 ${hCtaButtonLabel}
          </a>
          <div style="margin-top:8px;font-size:12px;color:#64748b;word-break:break-all;">
            Hoặc mở trực tiếp đường dẫn: <a href="${hUrl}" style="color:${ctaBg};">${hUrl}</a>
          </div>
        </div>

        <div style="background-color:${guideBg};border-left:4px solid ${guideBorder};border-radius:8px;padding:14px 16px;margin:0 0 18px;font-size:14px;">
          <div style="font-weight:bold;color:${headingColor};margin-bottom:6px;">Hướng dẫn đăng nhập nhanh:</div>
          <ol style="margin:0;padding-left:20px;color:#1e293b;">
            <li style="margin-bottom:4px;">Mở đường dẫn lớp học phía trên.</li>
            <li style="margin-bottom:4px;">Bấm nút <strong>"Đăng nhập bằng Google"</strong> và chọn đúng email <strong>${hEmail}</strong>.</li>
            <li>Bắt đầu ôn luyện và tham gia các Trò chơi và Đấu trường Boss!</li>
          </ol>
        </div>

        <p style="margin:0 0 16px;font-size:13.5px;color:#475569;background-color:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:12px 14px;">
          <strong>Lưu ý nhỏ:</strong> Để đảm bảo quyền lợi học tập, mỗi tài khoản chỉ sử dụng trên tối đa <strong>${maxDevices} thiết bị</strong> cố định (học 1 máy tại một thời điểm) và vui lòng không chia sẻ tài khoản cho người khác. Nếu gia đình thay đổi điện thoại hoặc máy tính mới, hãy nhắn tin cho Admin Đội Chiến binh để được hỗ trợ gỡ thiết bị cũ.
        </p>${supportHtmlBlock}

        <p style="margin:0 0 16px;">Chúc em học thật vui, chăm ngoan và đạt điểm 10 môn Tiếng Anh!</p>
        <p style="margin:0;">
          Trân trọng,<br />
          <strong style="color:${headingColor};">Admin Đội Chiến binh</strong>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return {
    to: safeEmail,
    subject,
    plainText,
    htmlBody,
    registeredDateVi,
    expiresDateVi,
    appUrl,
    ctaButtonLabel,
    gradeLabel: gradeShort,
  };
}

export async function sendApprovalEmailViaGmail(
  draft: ApprovalEmailDraft,
  accessToken: string
): Promise<void> {
  const encodedSubject = `=?UTF-8?B?${utf8ToBase64(draft.subject)}?=`;
  const encodedHtmlBody = utf8ToBase64(draft.htmlBody);

  const mimeMessage = [
    `To: ${draft.to}`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    encodedHtmlBody,
  ].join('\r\n');

  const raw = utf8ToBase64Url(mimeMessage);

  const response = await fetch(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw }),
    }
  );

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      clearCachedGmailAccessToken();
      throw new Error(
        'Phiên kết nối Gmail đã hết hạn hoặc chưa cấp quyền gửi thư. Admin vui lòng bấm "Kết nối Gmail" và thử gửi lại.'
      );
    }
    let detail = '';
    try {
      const errJson = (await response.json()) as { error?: { message?: string } };
      detail = errJson?.error?.message ? ` (${errJson.error.message})` : '';
    } catch {
      // Ignore parse error
    }
    throw new Error(`Không thể gửi email qua Gmail${detail}.`);
  }
}
