'use strict';

var mysql_query = require('../mysql/mysql_query');

//添加明细回
module.exports.addCabDepoDetRepl = function(cabEnqu, billNo, cabType, amount, callback) {
  mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, cabEnqu, cabRepl, billNo, cabType, curr, amount, creatTime, labe) ' +
    'SELECT tc.`user`, tc.comp, ?, ta.cabRepl, ?, ?, td.curr, ?, NOW(), CONCAT(\'供舱保函未中标，押金退回\') ' +
    'FROM wm_cabRepl ta INNER JOIN wm_repl tb ON ta.repl = tb.repl INNER JOIN wm_user tc ON tb.repler = tc.`user` ' +
    'INNER JOIN wm_cabEnqu td ON ta.cabEnqu = td.cabEnqu WHERE ta.cabEnqu = ? AND ta.stat <> 30;',
    [cabEnqu, billNo, cabType, amount, cabEnqu], callback);
};

//添加明细
module.exports.addCabDepoDet = function(user, comp, cabEnqu, cabRepl, cabType, curr, amount, labe, callback) {
  mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, cabEnqu, cabRepl, cabType, curr, amount, creatTime, labe) ' +
    'VALUES( ?, ?, ?, ?, ?, ?, ?, NOW(), ?);',
    [user, comp, cabEnqu, cabRepl, cabType, curr, amount, labe], callback);
};

//总行数
module.exports.getcabReplCount = function(userName, serv, depaPort, destPort, carr, cabSt, callback) {
  var param = [];
  var sql = 'SELECT COUNT(1) AS totalRows FROM wm_cabRepl ta '+
    'INNER JOIN wm_cabEnqu tb ON ta.cabEnqu = tb.cabEnqu '+
    'INNER JOIN wm_repl tc ON ta.repl = tc.repl '+
    'INNER JOIN wm_enqu td ON tc.enqu = td.enqu '+
    'LEFT JOIN wm_user tu ON tc.repler = tu.`user` '+
    'LEFT JOIN wm_comp tv ON tc.comp = tv.comp '+
    'LEFT JOIN wm_user tw ON tv.admi = tw.`user` AND tv.comp = tw.comp '+
    'LEFT JOIN wm_replRead ty ON td.repl = ty.repl LEFT JOIN wm_user tz ON ty.`user` = tz.`user` '+
    'WHERE ta.stat IN (30,40) AND (tu.userAcco = ? OR (tu.mobi = ? AND tu.mobiBind = 1) OR tw.userAcco = ? OR (tw.mobi = ? AND tw.mobiBind = 1) ' +
    'OR tz.userAcco = ? OR (tz.mobi = ? AND tz.mobiBind = 1)) ';
  param.push(userName,userName,userName,userName,userName,userName);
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
module.exports.getcabRepls = function(rowCount, pageIndex, userName, serv, depaPort, destPort, carr, cabSt, callback) {
  var param = [];
  var sql = 'SELECT tb.cabEnqu, ta.cabRepl, tc.repl, te.`user` reqUser, te.`name` reqName, te.mobi reqMobi, '+
    'IFNULL(tf.compAlia,te.compAlia) reqCompAlia, tb.curr, tb.depo, tg.portName depaPortName, th.portName destPortName, '+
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
    'LEFT JOIN wm_user te ON td.enquer = te.`user` '+
    'LEFT JOIN wm_comp tf ON te.comp = tf.comp '+
    'LEFT JOIN wm_port tg ON td.depaPort = tg.`port` '+
    'LEFT JOIN wm_port th ON td.destPort = th.`port` '+
    'LEFT JOIN wm_carr ti ON tc.carr = ti.carr '+
    'LEFT JOIN wm_serv tj ON td.serv = tj.serv '+
    'LEFT JOIN wm_user tu ON tc.repler = tu.`user` '+
    'LEFT JOIN wm_comp tv ON tc.comp = tv.comp '+
    'LEFT JOIN wm_user tw ON tv.admi = tw.`user` AND tv.comp = tw.comp '+
    'LEFT JOIN wm_replRead ty ON td.repl = ty.repl LEFT JOIN wm_user tz ON ty.`user` = tz.`user` '+
    'WHERE ta.stat IN (30,40) AND (tu.userAcco = ? OR (tu.mobi = ? AND tu.mobiBind = 1) OR tw.userAcco = ? OR (tw.mobi = ? AND tw.mobiBind = 1) ' +
    'OR tz.userAcco = ? OR (tz.mobi = ? AND tz.mobiBind = 1)) ';
  param.push(userName,userName,userName,userName,userName,userName);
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
  sql += 'ORDER BY tb.cabEnqu DESC ';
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

//超期自动确认
module.exports.autoCheck = function(cabRepl, cabEnqu, callback) {
  mysql_query('SELECT enquPerfTime FROM wm_cabEnqu WHERE cabEnqu = ? AND enquChecked = 1;', [cabEnqu], function(err, result){
    if (result.length > 0){
      mysql_query('UPDATE wm_cabRepl SET replChecked = 1, replCheckTime = NOW() ' +
        'WHERE cabRepl = ? AND TIMESTAMPDIFF(SECOND, ? ,NOW()) > 259200 AND replChecked = 0;',
        [cabRepl, result[0].enquPerfTime], callback);
    }
    else{
      callback(err, result);
    }
  });
};

//详情
module.exports.getCabRepl = function(userName, cabRepl, callback) {
  mysql_query('SELECT tb.cabEnqu, ta.cabRepl, td.enqu, tc.repl, ti.carrName, tj.servName, tg.portName depaPortName, '+
    'th.portName destPortName, tb.enquTar, tb.replTar, ta.trans, ta.voyage, ta.sailTime, tk.servName cabServName, tl.`user` cabProvUser, '+
    'IFNULL(tn.compAlia,tm.compAlia) cabProvAlia, te.`user` reqUser, te.`name` reqName, td.GP20, td.GP40, td.NOR40, td.HQ40, td.HQ45, '+
    'td.FR20, td.FR40, tc.FR20 FR20F, tc.FR40 FR40F, '+
    'tc.GP20 GP20F , tc.GP40 GP40F, tc.NOR40 NOR40F, tc.HQ40 HQ40F, tc.HQ45 HQ45F, tc.freiCurr, tc.RTMi, tc.KGAi, tc.winTime, ' +
    'tb.curr, tb.depo, tb.cabFee, tb.goodsStat, tb.enquFile, ta.replFile, tb.enquChkFin, tb.enquChkFinDet, ' +
    'tb.enquChkFinTime, ta.replChkFin, ta.replChkFinDet, ta.replChkFinTime, ta.platLabeR, tb.platLabeE, td.bulk, td.wate, '+
    'td.itemName, tb.teamAnge, ta.shutTime, ta.lastShutTime, ta.cabAddr, ta.lastCabTime, ta.replCLabe, tb.enquCLabe, ta.stat, tc.expiDate, ' +
    'CASE WHEN ta.stat = 30 AND ((ta.replChkFin = 0 AND (tb.enquChkFin IN (0,1))) OR  ' +
    '(ta.replChkFin = 1 AND tb.enquChkFin = 0)) AND TIMESTAMPDIFF(SECOND,ta.sailTime,NOW()) <= 432000 THEN 1 ' +
    'WHEN ta.stat = 40 THEN 2 ' +
    'WHEN ta.stat = 30 AND ta.replChkFin = 1 AND tb.enquChkFin = 1 THEN 3 ' +
    'WHEN ta.stat = 30 AND (ta.replChkFin = 2 OR tb.enquChkFin = 2 OR (((ta.replChkFin = 0 AND ' +
    'tb.enquChkFin IN (0,1)) OR (ta.replChkFin = 1 AND tb.enquChkFin = 0)) AND ' +
    'TIMESTAMPDIFF(SECOND,ta.sailTime,NOW()) > 432000 )) THEN 4 END cabSt, tc.replMemo, ta.delayhours ' +
    'FROM wm_cabRepl ta '+
    'INNER JOIN wm_cabEnqu tb ON ta.cabEnqu = tb.cabEnqu '+
    'INNER JOIN wm_repl tc ON ta.repl = tc.repl '+
    'INNER JOIN wm_enqu td ON tc.enqu = td.enqu '+
    'LEFT JOIN wm_user te ON td.enquer = te.`user` '+
    'LEFT JOIN wm_comp tf ON te.comp = tf.comp '+
    'LEFT JOIN wm_port tg ON td.depaPort = tg.`port` '+
    'LEFT JOIN wm_port th ON td.destPort = th.`port` '+
    'LEFT JOIN wm_carr ti ON tc.carr = ti.carr '+
    'LEFT JOIN wm_serv tj ON td.serv = tj.serv '+
    'LEFT JOIN wm_serv tk ON tb.cabServ = tk.serv '+
    'LEFT JOIN wm_cabProv tl ON tb.cabProv = tl.cabProv '+
    'LEFT JOIN wm_user tm ON tl.`user` = tm.`user` '+
    'LEFT JOIN wm_comp tn ON tm.comp = tn.comp '+
    'WHERE ta.cabRepl = ?; ',
    [cabRepl], callback);
};

//详情 回
module.exports.getCabReplR = function(repl, callback) {
  mysql_query('SELECT tb.cabEnqu, ta.cabRepl, tb.curr, tb.depo, ta.trans, ta.voyage, ta.sailTime, ta.lastShutTime, ta.cabAddr, ta.lastCabTime, tc.replMemo ' +
    'FROM wm_cabRepl ta ' +
    'INNER JOIN wm_cabEnqu tb ON ta.cabEnqu = tb.cabEnqu ' +
    'LEFT JOIN wm_repl tc ON tc.repl = ta.repl ' +
    'WHERE ta.repl = ?; ', [repl], callback);
};

//详情简
module.exports.getCabReplLite = function(cabRepl, callback) {
  mysql_query('SELECT ta.cabEnqu, tb.curr, tb.depo, tb.cabFee, ta.cabRepl, tb.enquChkFin, ta.replChkFin, tc.comp replComp, ' +
    'tc.repler, td.enquer, td.comp enquComp FROM wm_cabRepl ta ' +
    'INNER JOIN wm_cabEnqu tb ON ta.cabEnqu = tb.cabEnqu INNER JOIN wm_repl tc ON ta.repl = tc.repl ' +
    'INNER JOIN wm_enqu td ON tc.enqu = td.enqu WHERE ta.cabRepl = ?;',
    [cabRepl], callback);
};

//新建
module.exports.newCabRepl = function(cabEnqu, repl, trans, voyage, sailTime, lastShutTime, cabAddr, lastCabTime, delayhours, callback) {
  mysql_query('INSERT INTO wm_cabRepl (cabEnqu, repl, trans, voyage, sailTime, lastShutTime, cabAddr, lastCabTime, delayhours, stat) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 10);',
    [cabEnqu, repl, trans, voyage, sailTime, lastShutTime, cabAddr, lastCabTime, delayhours], callback);
};

//判断操作是否为本人/公司
module.exports.checkUser = function(userName, cabRepl, callback){
  mysql_query('SELECT tc.repler, tc.comp, td.`user`, td.comp ucomp, tc.enquer, tc.ecomp FROM ' +
    '(SELECT ta.repler, ta.comp, tc.enquer, tc.comp ecomp FROM wm_repl ta INNER JOIN wm_cabRepl tb ON ta.repl = tb.repl ' +
    'LEFT JOIN wm_enqu tc ON ta.enqu = tc.enqu WHERE tb.cabRepl = ?) tc, ' +
    'wm_user td WHERE td.userAcco = ? OR (td.mobi = ? AND td.mobiBind = 1)',
    [cabRepl, userName, userName],callback)
};

//上传水单
module.exports.cabReplFile = function(cabRepl, replFile, callback) {
  mysql_query('UPDATE wm_cabRepl SET replFile = ? WHERE cabRepl = ? ;', [replFile, cabRepl], callback);
};

//修改状态
module.exports.chgStat30 = function(cabRepl, cabEnqu, callback) {
  mysql_query('UPDATE wm_cabRepl SET stat = 30 WHERE cabRepl = ? ;', [cabRepl], function(err, result){
    mysql_query('UPDATE wm_cabEnqu SET stat = 30, winCabRepl = ? WHERE cabEnqu = ?;', [cabRepl, cabEnqu],callback);
  });
};

//修改状态
module.exports.chgStat50 = function(cabEnqu, callback) {
  mysql_query('UPDATE wm_cabRepl SET stat = 50 WHERE cabEnqu = ? AND stat <> 30;', [cabEnqu],callback);
};

//确认对方完成
module.exports.checkFin = function(cabRepl, replChkFin, replChkFinDet, callback) {
  if (replChkFin == 1){
    mysql_query('UPDATE wm_cabRepl SET replChkFin = 1, replChkFinTime = NOW() WHERE cabRepl = ? AND replChkFin <> 1;',
      [cabRepl], callback);
  }
  else {
    mysql_query('UPDATE wm_cabRepl SET replChkFin = 2, replChkFinDet = ? WHERE cabRepl = ? AND replChkFin <> 1;',
      [replChkFinDet, cabRepl], callback);
  }
};

//流程备注
module.exports.replCLabe = function(cabRepl, replCLabe, callback) {
  mysql_query('UPDATE wm_cabRepl SET replCLabe = ? WHERE cabRepl = ? ;', [replCLabe, cabRepl], callback);
};