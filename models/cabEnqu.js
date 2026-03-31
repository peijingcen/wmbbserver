'use strict';

var mysql_query = require('../mysql/mysql_query');

//添加明细
module.exports.addCabDepoDet = function(user, comp, cabEnqu, cabRepl, cabType, curr, amount, labe, callback) {
  mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, cabEnqu, cabRepl, cabType, curr, amount, creatTime, labe) ' +
    'VALUES( ?, ?, ?, ?, ?, ?, ?, NOW(), ?);',
    [user, comp, cabEnqu, cabRepl, cabType, curr, amount, labe], callback);
};

//添加明细回
module.exports.addCabDepoDetRepl = function(cabEnqu, billNo, cabType, curr, amount, labe, callback) {
  mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, cabEnqu, cabRepl, billNo, cabType, curr, amount, creatTime, labe) ' +
    'SELECT tc.`user`, tc.comp, ?, ta.cabRepl, ?, ?, ?, ?, NOW(), ? FROM wm_cabRepl ta ' +
    'INNER JOIN wm_repl tb ON ta.repl = tb.repl INNER JOIN wm_user tc ON tb.repler = tc.`user` ' +
    'WHERE ta.cabEnqu = ?;',
    [cabEnqu, billNo, cabType, curr, amount, labe, cabEnqu], callback);
};

//总行数
module.exports.getcabEnquCount = function(userName, serv, depaPort, destPort, carr, cabSt, callback) {
  var param = [];
  var sql = 'SELECT COUNT(1) AS totalRows FROM wm_cabRepl ta '+
    'INNER JOIN wm_cabEnqu tb ON ta.cabEnqu = tb.cabEnqu '+
    'INNER JOIN wm_repl tc ON ta.repl = tc.repl '+
    'INNER JOIN wm_enqu td ON tc.enqu = td.enqu '+
    'LEFT JOIN wm_user tu ON td.enquer = tu.`user` '+
    'LEFT JOIN wm_comp tv ON td.comp = tv.comp '+
    'LEFT JOIN wm_user tw ON tv.admi = tw.`user` AND tv.comp = tw.comp '+
    'LEFT JOIN wm_user tx ON td.mngr = tx.`user` '+
    'LEFT JOIN wm_enquRead ty ON td.enqu = ty.enqu LEFT JOIN wm_user tz ON ty.`user` = tz.`user` '+
    'WHERE ta.stat IN (30,40) AND (tu.userAcco = ? OR (tu.mobi = ? AND tu.mobiBind = 1) OR tw.userAcco = ? OR (tw.mobi = ? AND tw.mobiBind = 1) ' +
    'OR tx.userAcco = ? OR (tx.mobi = ? AND tx.mobiBind = 1) OR tz.userAcco = ? OR (tz.mobi = ? AND tz.mobiBind = 1)) ';
  param.push(userName,userName,userName,userName,userName,userName,userName,userName);
  if (serv && serv != '0') {
    sql += ' AND td.serv = ? ';
    param.push(serv);
  }
  if (depaPort && depaPort != '0') {
    sql += ' AND td.depaPort = ? ';
    param.push(depaPort);
  }
  if (destPort && destPort != '0') {
    sql += ' AND td.destPort = ? ';
    param.push(destPort);
  }
  if (carr && carr != '0') {
    sql += ' AND tc.carr = ? ';
    param.push(carr);
  }
  if (cabSt == '1') { //正常
    sql += 'AND ta.stat = 30 AND ((ta.replChkFin = 0 AND (tb.enquChkFin IN (0,1))) OR ' +
      '(ta.replChkFin = 1 AND tb.enquChkFin = 0)) AND TIMESTAMPDIFF(SECOND,ta.sailTime,NOW()) <= 432000 ';
  }
  else if (cabSt == '2'){//退关
    sql += 'AND ta.stat = 40 ';
  }
  else if (cabSt == '3'){//履约
    sql += 'AND ta.stat = 30 AND ta.replChkFin = 1 AND tb.enquChkFin = 1 ';
  }
  else if (cabSt == '4'){//争议
    sql += 'AND ta.stat = 30 AND (ta.replChkFin = 2 OR tb.enquChkFin = 2 OR (((ta.replChkFin = 0 AND ' +
      'tb.enquChkFin IN (0,1)) OR (ta.replChkFin = 1 AND tb.enquChkFin = 0)) ' +
      'AND TIMESTAMPDIFF(SECOND,ta.sailTime,NOW()) > 432000 )) ';
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getcabEnqus = function(rowCount, pageIndex, userName, serv, depaPort, destPort, carr, cabSt, callback) {
  var param = [];
  var sql = 'SELECT tb.cabEnqu, ta.cabRepl, tc.repl, te.`user` provUser, te.`name` provName, te.mobi provMobi, '+
    'IFNULL(tf.compAlia,te.compAlia) provCompAlia, tb.curr, tb.depo, tg.portName depaPortName, th.portName destPortName, '+
    'ti.carrName, tj.servName, tb.goodsStat, tc.winTime, tc.expiDate, tb.cabFee, ' +
    'CASE WHEN ta.stat = 30 AND ((ta.replChkFin = 0 AND (tb.enquChkFin IN (0,1))) OR  ' +
    '(ta.replChkFin = 1 AND tb.enquChkFin = 0)) AND TIMESTAMPDIFF(SECOND,ta.sailTime,NOW()) <= 432000 THEN 1 ' +
    'WHEN ta.stat = 40 THEN 2 ' +
    'WHEN ta.stat = 30 AND ta.replChkFin = 1 AND tb.enquChkFin = 1 THEN 3 ' +
    'WHEN ta.stat = 30 AND (ta.replChkFin = 2 OR tb.enquChkFin = 2 OR (((ta.replChkFin = 0 AND ' +
    'tb.enquChkFin IN (0,1)) OR (ta.replChkFin = 1 AND tb.enquChkFin = 0)) AND ' +
    'TIMESTAMPDIFF(SECOND,ta.sailTime,NOW()) > 432000 )) THEN 4 END cabSt, ta.delayhours ' +
    'FROM wm_cabRepl ta '+
    'INNER JOIN wm_cabEnqu tb ON ta.cabEnqu = tb.cabEnqu '+
    'INNER JOIN wm_repl tc ON ta.repl = tc.repl '+
    'INNER JOIN wm_enqu td ON tc.enqu = td.enqu '+
    'LEFT JOIN wm_user te ON tc.repler = te.`user` '+
    'LEFT JOIN wm_comp tf ON te.comp = tf.comp '+
    'LEFT JOIN wm_port tg ON td.depaPort = tg.`port` '+
    'LEFT JOIN wm_port th ON td.destPort = th.`port` '+
    'LEFT JOIN wm_carr ti ON tc.carr = ti.carr '+
    'LEFT JOIN wm_serv tj ON td.serv = tj.serv '+
    'LEFT JOIN wm_user tu ON td.enquer = tu.`user` '+
    'LEFT JOIN wm_comp tv ON td.comp = tv.comp '+
    'LEFT JOIN wm_user tw ON tv.admi = tw.`user` AND tv.comp = tw.comp '+
    'LEFT JOIN wm_user tx ON td.mngr = tx.`user` '+
    'LEFT JOIN wm_enquRead ty ON td.enqu = ty.enqu LEFT JOIN wm_user tz ON ty.`user` = tz.`user` '+
    'WHERE ta.stat IN (30,40) AND (tu.userAcco = ? OR (tu.mobi = ? AND tu.mobiBind = 1) OR tw.userAcco = ? OR (tw.mobi = ? AND tw.mobiBind = 1) ' +
    'OR tx.userAcco = ? OR (tx.mobi = ? AND tx.mobiBind = 1) OR tz.userAcco = ? OR (tz.mobi = ? AND tz.mobiBind = 1)) ';
  param.push(userName,userName,userName,userName,userName,userName,userName,userName);
  if (serv && serv != '0') {
    sql += ' AND td.serv = ? ';
    param.push(serv);
  }
  if (depaPort && depaPort != '0') {
    sql += ' AND td.depaPort = ? ';
    param.push(depaPort);
  }
  if (destPort && destPort != '0') {
    sql += ' AND td.destPort = ? ';
    param.push(destPort);
  }
  if (carr && carr != '0') {
    sql += ' AND tc.carr = ? ';
    param.push(carr);
  }
  if (cabSt == '1') { //正常
    sql += 'AND ta.stat = 30 AND ((ta.replChkFin = 0 AND (tb.enquChkFin IN (0,1))) OR ' +
      '(ta.replChkFin = 1 AND tb.enquChkFin = 0)) AND TIMESTAMPDIFF(SECOND,ta.sailTime,NOW()) <= 432000 ';
  }
  else if (cabSt == '2'){//退关
    sql += 'AND ta.stat = 40 ';
  }
  else if (cabSt == '3'){//履约
    sql += 'AND ta.stat = 30 AND ta.replChkFin = 1 AND tb.enquChkFin = 1 ';
  }
  else if (cabSt == '4'){//争议
    sql += 'AND ta.stat = 30 AND (ta.replChkFin = 2 OR tb.enquChkFin = 2 OR (((ta.replChkFin = 0 AND ' +
      'tb.enquChkFin IN (0,1)) OR (ta.replChkFin = 1 AND tb.enquChkFin = 0)) ' +
      'AND TIMESTAMPDIFF(SECOND,ta.sailTime,NOW()) > 432000 )) ';
  }
  sql += 'ORDER BY ta.cabEnqu DESC ';
  if (rowCount && rowCount != 0) {
    sql += 'LIMIT ?, ? ';
    if (!pageIndex) {
      pageIndex = 1;
    }
    param.push((pageIndex - 1) * rowCount);
    param.push(parseInt(rowCount));
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//详情
module.exports.getCabEnqu = function(cabEnqu, callback) {
  mysql_query('SELECT tb.cabEnqu, ta.cabRepl, td.enqu, tc.repl, ti.carrName, tj.servName, tg.portName depaPortName, '+
    'th.portName destPortName, tb.enquTar, tb.replTar, ta.trans, ta.voyage, ta.sailTime, tk.servName cabServName, tl.`user` cabProvUser, '+
    'IFNULL(tn.compAlia,tm.compAlia) cabProvAlia, te.`user` provUser, te.`name` provName, td.GP20, td.GP40, td.NOR40, td.HQ40, td.HQ45, ' +
    'td.FR20, td.FR40, tc.FR20 FR20F, tc.FR40 FR40F, '+
    'tc.GP20 GP20F , tc.GP40 GP40F, tc.NOR40 NOR40F, tc.HQ40 HQ40F, tc.HQ45 HQ45F, tc.freiCurr, tc.RTMi, tc.KGAi, tc.winTime, ' +
    'tb.curr, tb.depo, tb.cabFee, tb.goodsStat, tb.enquFile, ta.replFile, tb.enquChkFin, tb.enquChkFinDet, tb.enquChkFinTime, ' +
    'ta.replChkFin, ta.replChkFinDet, ta.replChkFinTime, ta.platLabeR, tb.platLabeE, td.bulk, td.wate, td.itemName, tb.teamAnge, '+
    'ta.shutTime, ta.lastShutTime, ta.cabAddr, ta.lastCabTime, ta.replCLabe, tb.enquCLabe, td.enquer, td.mngr, ta.stat, tc.expiDate, ' +
    'CASE WHEN ta.stat = 30 AND ((ta.replChkFin = 0 AND (tb.enquChkFin IN (0,1))) OR  ' +
    '(ta.replChkFin = 1 AND tb.enquChkFin = 0)) AND TIMESTAMPDIFF(SECOND,ta.sailTime,NOW()) <= 432000 THEN 1 ' +
    'WHEN ta.stat = 40 THEN 2 ' +
    'WHEN ta.stat = 30 AND ta.replChkFin = 1 AND tb.enquChkFin = 1 THEN 3 ' +
    'WHEN ta.stat = 30 AND (ta.replChkFin = 2 OR tb.enquChkFin = 2 OR (((ta.replChkFin = 0 AND ' +
    'tb.enquChkFin IN (0,1)) OR (ta.replChkFin = 1 AND tb.enquChkFin = 0)) AND ' +
    'TIMESTAMPDIFF(SECOND,ta.sailTime,NOW()) > 432000 )) THEN 4 END cabSt, tc.replMemo, ta.delayhours ' +
    'FROM wm_cabRepl ta ' +
    'INNER JOIN wm_cabEnqu tb ON ta.cabEnqu = tb.cabEnqu '+
    'INNER JOIN wm_repl tc ON ta.repl = tc.repl '+
    'INNER JOIN wm_enqu td ON tc.enqu = td.enqu '+
    'LEFT JOIN wm_user te ON tc.repler = te.`user` '+
    'LEFT JOIN wm_comp tf ON te.comp = tf.comp '+
    'LEFT JOIN wm_port tg ON td.depaPort = tg.`port` '+
    'LEFT JOIN wm_port th ON td.destPort = th.`port` '+
    'LEFT JOIN wm_carr ti ON tc.carr = ti.carr '+
    'LEFT JOIN wm_serv tj ON td.serv = tj.serv '+
    'LEFT JOIN wm_serv tk ON tb.cabServ = tk.serv '+
    'LEFT JOIN wm_cabProv tl ON tb.cabProv = tl.cabProv '+
    'LEFT JOIN wm_user tm ON tl.`user` = tm.`user` '+
    'LEFT JOIN wm_comp tn ON tm.comp = tn.comp '+
    'WHERE tb.cabEnqu = ?; ', [cabEnqu], callback);
};

//详情询盘
module.exports.getCabEnquE = function(enqu, callback) {
  mysql_query('SELECT ta.cabEnqu, ta.enqu, ta.enquTar, ta.replTar, ta.curr, ta.depo, ta.cabFee, tb.servName cabServName, ' +
    'ta.goodsStat, ta.enquFile, ta.enquPerfed, ta.enquPerfDet, ta.enquChecked, ta.enquCheckDet, ta.teamAnge, td.replMemo ' +
    'FROM wm_cabEnqu ta ' +
    'LEFT JOIN wm_serv tb ON ta.cabServ = tb.serv ' +
    'LEFT JOIN wm_enqu tc ON tc.enqu = ta.enqu ' +
    'LEFT JOIN wm_repl td ON td.repl = tc.repl ' +
    'WHERE ta.enqu = ?; ', [enqu], callback);
};

//详情简
module.exports.getCabEnquLite = function(cabEnqu, callback) {
  mysql_query('SELECT ta.curr, ta.depo, ta.cabFee, ta.cabEnqu, tb.cabRepl, ta.enquChkFin, tb.replChkFin, tc.repler, tc.comp replComp, ' +
    'td.enquer, td.comp enquComp FROM wm_cabEnqu ta LEFT JOIN wm_cabRepl tb ON ta.winCabRepl = tb.cabRepl ' +
    'LEFT JOIN wm_repl tc ON tb.repl = tc.repl LEFT JOIN wm_enqu td ON ta.enqu = td.enqu WHERE ta.cabEnqu = ?; ', [cabEnqu], callback);
};

//新建
module.exports.newCabEnqu = function(enqu, curr, depo, cabFee, enquTar, replTar, teamAnge, provType, cabServ, cabProv, guar, callback) {
  mysql_query('INSERT INTO wm_cabEnqu (enqu, curr, depo, cabFee, enquTar, replTar, teamAnge, provType, cabServ, cabProv, guar, stat) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 10);',
    [enqu, curr, depo, cabFee, enquTar, replTar, teamAnge, provType, cabServ, cabProv, guar], callback);
};

//判断操作是否为本人/公司
module.exports.checkUser = function(userName, cabEnqu, callback){
  mysql_query('SELECT tc.enquer, tc.comp, td.`user`, td.comp ucomp FROM ' +
    '(SELECT ta.enquer, ta.comp FROM wm_enqu ta INNER JOIN wm_cabEnqu tb ON ta.enqu = tb.enqu WHERE tb.cabEnqu = ?) tc, ' +
    'wm_user td WHERE td.userAcco = ? OR (td.mobi = ? AND td.mobiBind = 1)',
    [cabEnqu, userName, userName],callback)
};

//上传水单
module.exports.cabEnquFile = function(cabEnqu, enquFile, callback) {
  mysql_query('UPDATE wm_cabEnqu SET enquFile = ? WHERE cabEnqu = ? ;', [enquFile, cabEnqu], callback);
};

//修改状态
module.exports.chgStat = function(cabEnqu, stat, callback) {
  mysql_query('UPDATE wm_cabEnqu SET stat = ? WHERE cabEnqu = ? ;', [stat, cabEnqu], function(err, result){
    mysql_query('UPDATE wm_cabRepl SET stat = ? WHERE cabEnqu = ? ;', [stat, cabEnqu],callback);
  });
};

//修改状态40
module.exports.chgStat40 = function(cabEnqu, callback) {
  mysql_query('UPDATE wm_cabEnqu SET stat = 40 WHERE cabEnqu = ?;', [cabEnqu],function(err, result){
    mysql_query('UPDATE wm_cabRepl SET stat = 40, shutTime = NOW() WHERE cabEnqu = ? AND stat = 30;', [cabEnqu], callback);
  });
};

//流程备注
module.exports.enquCLabe = function(cabEnqu, enquCLabe, callback) {
  mysql_query('UPDATE wm_cabEnqu SET enquCLabe = ? WHERE cabEnqu = ? ;', [enquCLabe, cabEnqu], callback);
};

//确认对方完成
module.exports.checkFin = function(cabEnqu, enquChkFin, enquChkFinDet, callback) {
  if (enquChkFin == 1){
    mysql_query('UPDATE wm_cabEnqu SET enquChkFin = 1, enquChkFinTime = NOW() WHERE cabEnqu = ? AND enquChkFin <> 1;',
      [cabEnqu], callback);
  }
  else {
    mysql_query('UPDATE wm_cabEnqu SET enquChkFin = 2, enquChkFinDet = ? WHERE cabEnqu = ? AND enquChkFin <> 1;',
      [enquChkFinDet, cabEnqu], callback);
  }
};
