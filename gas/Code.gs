/**
 * VALORANT Tournament Manager - Google Apps Script backend
 *
 * 機能:
 *   GET  : 1 枚目のシートの参加者データを JSON で返す
 *   POST : 受け取ったチーム割り当てを 1 枚目のシートの該当行に書き戻す
 *
 * ※ 複数シートが存在することを考慮し、必ず spreadsheet.getSheets()[0] で
 *    1 枚目のシートを明示的に指定する。
 *
 * 想定シート列構成（1 行目はヘッダー）:
 *   A: name (名前)
 *   B: discordId (Discord ID, 任意)
 *   C: highestRank (最高ランク, 例: "ダイヤ 2")
 *   D: currentRank (現在ランク)
 *   E: teamId (出力先 / 任意)
 *   F: note (メモ, 任意)
 */

const HEADER_ROW = 1;
const COL = {
  name: 1,
  discordId: 2,
  highestRank: 3,
  currentRank: 4,
  teamId: 5,
  note: 6,
};

function getFirstSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  // 複数シートがある場合でも 1 枚目を必ず使う
  return spreadsheet.getSheets()[0];
}

function doGet() {
  try {
    const sheet = getFirstSheet_();
    const lastRow = sheet.getLastRow();
    const players = [];

    if (lastRow > HEADER_ROW) {
      const range = sheet.getRange(HEADER_ROW + 1, 1, lastRow - HEADER_ROW, 6);
      const values = range.getValues();
      values.forEach(function (row, i) {
        const name = String(row[COL.name - 1] || "").trim();
        if (!name) return;
        players.push({
          rowIndex: HEADER_ROW + 1 + i,
          name: name,
          discordId: String(row[COL.discordId - 1] || "").trim(),
          highestRank: String(row[COL.highestRank - 1] || "").trim(),
          currentRank: String(row[COL.currentRank - 1] || "").trim(),
          teamId: row[COL.teamId - 1] === "" ? null : row[COL.teamId - 1],
          note: String(row[COL.note - 1] || "").trim(),
        });
      });
    }

    return jsonResponse_({ ok: true, players: players });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.action !== "writeTeams") {
      return jsonResponse_({ ok: false, error: "unknown action: " + body.action });
    }

    const sheet = getFirstSheet_();
    const assignments = body.assignments || [];
    assignments.forEach(function (a) {
      if (!a || typeof a.rowIndex !== "number") return;
      const value = a.teamId == null ? "" : a.teamId;
      sheet.getRange(a.rowIndex, COL.teamId).setValue(value);
    });

    return jsonResponse_({ ok: true, written: assignments.length });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
