'use strict';

var mysql_query = require('../mysql/mysql_query');

//添加明细
module.exports.addDepoRes = function(user, comp, ID, bID, cabType, curr, amount, balance, labe, callback) {
  mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, ID, bID, cabType, curr, amount, balance, creatTime, labe) ' +
    'VALUES( ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?);',
    [user, comp, ID, bID, cabType, curr, amount, balance, labe], callback);    //此处ID   咨询ID
};

//过期处理
module.exports.overdueDisp = function(callback) {
  mysql_query('SELECT servDisp FROM wm_servDisp WHERE guarstat = 0 AND reqUser = 0 AND guarType = 2 AND TIMESTAMPDIFF(SECOND,expiTime,Now()) > 0;', [],
    function (err, resRows){
      if (resRows.length > 0){
        var sDisps = [];
        resRows.forEach(function (row) {
          sDisps.push(row.servDisp);
        });
        mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, ID, cabType, curr, amount, balance, creatTime, labe) ' +
          'SELECT ta.resUser, tb.comp, ta.cabDisp, 10, ta.curr, ta.depo, td.balance, ta.expiTime, \'服务展示过期\' ' +
          'FROM wm_servDisp ta ' +
          'LEFT JOIN wm_user tb ON ta.resUser = tb.`user` ' +
          'LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
          'LEFT JOIN v_balance td ON ta.resUser = td.user AND ta.curr = td.curr ' +
          'WHERE ta.servDisp IN (?);', [sDisps], function (err, resRows2){
          mysql_query('UPDATE wm_servDisp SET guarStat = 20 WHERE servDisp IN (?) AND guarStat = 0 ;', [sDisps], callback)
        })
      }
      else {
        callback(true)
      }
    })
};

//判断争议
module.exports.controversy = function(callback) {
  mysql_query('UPDATE wm_servDisp SET stat = 50 WHERE reqUser > 0 AND stat = 10 AND TIMESTAMPDIFF(SECOND,creatTime,NOW() > 432000);',
    [], callback);
};

//列表行数
module.exports.getServDispCount = function(user, listType, serv, port, guarType, guarStat, callback) {
  var param = [];
  var sql = 'SELECT COUNT(1) AS totalRows FROM wm_servDisp ta '+
      'LEFT JOIN v_user tg ON ta.reqUser = tg.user ' +
    	'LEFT JOIN v_user th ON ta.resUser = th.user ' +
  		'WHERE 1=1 ';
  if (guarType && guarType != '0') {
    sql += 'AND ta.guarType = ? ';
    param.push(guarType);
  }
  if (listType == '1') {
    sql += 'AND (ta.reqUser = ? OR tg.admi = ?) AND ta.resUser > 0 ';
    param.push(user,user);
  }
  else if (listType == '2'){
    sql += 'AND (ta.resUser = ? OR th.admi = ?) AND ta.reqUser > 0 ';
    param.push(user,user);
  }else if (listType == '3'){
    sql += 'AND ta.reqUser = 0 AND ta.guarStat = 0 AND DATEDIFF(Now(),ta.expiTime) >0 ' +
      'AND (length(IFNULL(ta.SendTo,\'\'))=0 OR (length(IFNULL(ta.SendTo,\'\'))>0 AND CcontainSubstr(?,ta.SendTo)=1)) '; //指定接收人';
    param.push(user,user);
  }
  else if (listType == '4') { //4
    sql += 'AND ta.resUser = ? ';   //AND ta.reqUser = 0   已购买的也显示，去掉ta.reqUser = 0
    param.push(user);
  }
  if (guarStat && guarStat != '-1') {
    sql += 'AND ta.guarStat = ? ';
    param.push(guarStat);
  }
  if (serv && serv != '0') {
    sql += 'AND ta.serv = ? ';
    param.push(serv);
  }
  if (port && port != '0') {
    sql += 'AND ta.port = ? ';
    param.push(port);
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getServDisps = function(rowCount, pageIndex, user, listType, serv, port, guarType, guarStat, callback) {
  var param = [];
  var sql = 'SELECT ta.servDisp, ta.guarType, ta.reqUser, ta.resUser, tg.name reqName, th.name resName, th.compAlia, ta.resUser, ta.serv, td.servName, ' +
    'ta.servOpti, te.`name` servOptiName, ta.`port`, tf.portName, ta.curr, ta.depo, ' +
    'ta.guarStat, ta.showname, ta.label, ta.expiTime, ta.lastShutTime, ta.delayhours, ta.NonDep, ta.creatTime ' +
    'FROM wm_servDisp ta ' +
    'LEFT JOIN wm_serv td ON ta.serv = td.serv ' +
    'LEFT JOIN wm_servOpti te ON ta.servOpti = te.servOpti ' +
    'LEFT JOIN wm_port tf ON ta.`port` = tf.`port` ' +
    'LEFT JOIN v_user tg ON ta.reqUser = tg.user ' +
    'LEFT JOIN v_user th ON ta.resUser = th.user ' +
    'WHERE 1=1 ';
  if (guarType && guarType != '0') {
    sql += 'AND ta.guarType = ? ';
    param.push(guarType);
  }
  if (listType == '1') {
    sql += 'AND (ta.reqUser = ? OR tg.admi = ?) AND ta.resUser > 0 ';
    param.push(user,user);
  }
  else if (listType == '2'){
    sql += 'AND (ta.resUser = ? OR th.admi = ?) AND ta.reqUser > 0 ';
    param.push(user,user);
  }
  else if (listType == '3'){
    sql += 'AND ta.reqUser = 0 AND ta.guarStat = 0 AND ta.resUser <> ? AND TIMESTAMPDIFF(SECOND,Now(),ta.expiTime) > 0 ' +
      'AND (length(IFNULL(ta.SendTo,\'\'))=0 OR (length(IFNULL(ta.SendTo,\'\'))>0 AND CcontainSubstr(?,ta.SendTo)=1)) ';    //指定接收人';
    param.push(user,user);
  }
  else if (listType == '4') { //4
    sql += 'AND ta.resUser = ? ';   //AND ta.reqUser = 0   已购买的也显示，去掉ta.reqUser = 0
    param.push(user);
  }
  if (guarStat && guarStat != '-1') {
    sql += 'AND ta.guarStat = ? ';
    param.push(guarStat);
  }
  if (serv && serv != '0') {
    sql += 'AND ta.serv = ? ';
    param.push(serv);
  }
  if (port && port != '0') {
    sql += 'AND ta.port = ? ';
    param.push(port);
  }
  sql += 'ORDER BY ta.servDisp DESC ';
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
module.exports.getServDisp = function(servDisp, callback) {
	console.log(1);
  mysql_query('SELECT ta.servDisp, ta.cons, ta.resp, ta.reqUser, tb.comp reqComp, tb.userAcco reqAcco, tb.`name` reqName, tb.mobi reqmobi, ' +
    'IFNULL(tc.compAlia,tb.compAlia) reqAlia, IFNULL(tc.compName,tb.compName) reqcompName, ta.resUser, tb1.comp resComp, tb1.userAcco resAcco, tb1.`name` resName, tb1.mobi resmobi, ' +
    'IFNULL(tc1.compAlia,tb1.compAlia) resAlia, IFNULL(tc1.compName,tb1.compName) rescompName, ta.guarType, ta.serv, td.servName, ta.servOpti, te.`name` servOptiName, ' +
    'ta.`port`, tf.portName, tf.chsName, ta.curr, ta.depo, ta.trcurr, ta.trdepo, ta.reqTar, ta.resTar, ta.creatTime, ta.effTime, ta.expiTime, ' +
    'ta.lastShutTime, ta.guarStat, ta.reqLabe, ta.reqFile, ta.reqChkFin, ta.reqFinTime, IFNULL(ta.reqFinDet,\'\') reqFinDet, ta.shutUser, tb2.name shutname, ' +
    'ta.resLabe, ta.resFile, ta.resChkFin, ta.resFinTime, IFNULL(ta.resFinDet,\'\') resFinDet, ta.showname, ta.label, ta.shutTime, tb2.name shutname, ' +
    'ta.expiTime, ta.lastShutTime, ta.delayhours, ta.NonDep, ta.IsEv, tl.Result EvResult, tl.Remark EvRemark, ta.BuyTime, ta.goodsStat, ta.payStat ' +
    'FROM wm_servDisp ta ' +
    'LEFT JOIN wm_user tb ON ta.reqUser = tb.`user` ' +
    'LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
    'LEFT JOIN wm_user tb1 ON ta.resUser = tb1.`user` ' +
    'LEFT JOIN wm_comp tc1 ON tb1.comp = tc1.comp ' +
    'LEFT JOIN wm_user tb2 ON ta.shutUser = tb2.user ' +    
    'LEFT JOIN wm_serv td ON ta.serv = td.serv ' +
    'LEFT JOIN wm_servOpti te ON ta.servOpti = te.servOpti ' +
    'LEFT JOIN wm_port tf ON ta.`port` = tf.`port` ' +
    'LEFT JOIN (select evaluation, ID,Result, Remark from wm_evaluation where Etype = \'FW\') tl ON tl.ID = ta.servDisp '+    
    'WHERE ta.servDisp = ?;',
    [servDisp], callback);
};

//新增保函 展示
module.exports.newServDisp = function(user, serv, servOpti, port, curr, depo, reqTar, resTar, expiTime, lastShutTime, showname, label, delayhours, NonDep, sendTo,platUser, callback){
  mysql_query('INSERT INTO wm_servDisp (reqUser, resUser, guarType, serv, servOpti, `port`, curr, depo, ' +
    'reqTar, resTar, creatTime, expiTime, lastShutTime, guarStat, showname, label, delayhours, NonDep, sendTo, IsEv, platUser) ' +
    'VALUES (0, ?, 2, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?, 0, ?, ?, ?, ?, ?, ?, ?);',
    [user, serv, servOpti, port, curr, depo, reqTar, resTar, expiTime, lastShutTime, showname, label, delayhours, NonDep, sendTo, -1, platUser],callback)
};

//新增保函 咨询发起
module.exports.newServDispcons = function(cons, user, serv, servOpti, port, curr, depo, reqTar, resTar, expiTime, sendTo, callback){
  mysql_query('INSERT INTO wm_servDisp (cons, reqUser, resUser, guarType, serv, servOpti, `port`, curr, depo, ' +
    'reqTar, resTar, creatTime, expiTime, guarStat, delayhours, NonDep, sendTo) ' +
    'VALUES (?, ?, 0, 1, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, 0, 0, 0, ?);',
    [cons, user, serv, servOpti, port, curr, depo, reqTar, resTar, expiTime, sendTo],callback)
};

//判断用户
module.exports.chkUser = function(servDisp, user, comp, callback){
  mysql_query('SELECT ta.servDisp, ta.cons, td.resp, ta.reqUser, tb.comp reqComp, tb.compName reqcompName, tb.compAlia reqcompAlia, ' +
  	'ta.resUser, tc.comp resComp, tc.compName rescompName, tc.compAlia rescompAlia, ta.creatTime, '+	
    'ta.guarType, ta.curr, ta.depo, ta.trcurr, ta.trdepo, IFNULL(ta.NonDep,0) NonDep, IFNULL(te.balance,0) reqbalance, IFNULL(tf.balance,0) resbalance ' +
    'FROM wm_servDisp ta LEFT JOIN v_user tb ON ta.reqUser = tb.`user` ' +
    'LEFT JOIN v_user tc ON ta.resUser = tc.`user` ' +
    'LEFT JOIN wm_cons td ON ta.cons = td.cons ' +
    'LEFT JOIN v_balance te ON te.user = ta.reqUser AND te.curr = ta.curr ' +
    'LEFT JOIN v_balance tf ON tf.user = ta.resUser AND tf.curr = ta.curr ' +
    'WHERE ta.servDisp = ?;', [servDisp],
    function (err, resChk) {
      if (!err) {
        if (resChk[0].reqUser == user ||(resChk[0].reqComp == comp && comp > 0)){
          callback('', 1, resChk);//求服务
        }
        else if (resChk[0].resUser == user ||(resChk[0].resComp == comp && comp > 0)){
          callback('', 2, resChk);//供服务
        }
        else {
          callback(1);
        }
      }
      else{
        callback(1);
      }
    })
};

//购买
module.exports.buyServDisp = function(servDisp, reqUser, callback) {
  mysql_query('UPDATE wm_servDisp SET guarStat = 10, reqUser = ?, BuyTime = NOW() WHERE servDisp = ? AND reqUser = 0 AND guarStat = 0 ;', [reqUser, servDisp], callback);
};

//提供保函
module.exports.putServDisp = function(cons, resUser, callback) {
  mysql_query('UPDATE wm_servDisp SET resUser = ? WHERE cons = ? AND resUser = 0;', [resUser, cons], callback);
};

//供舱方确认对方完成
module.exports.resFin = function(servDisp, resChkFin, resFinDet, callback) {
	var reqUser,reqcompAlia,reqcompName,resUser,rescompAlia,rescompName,curr,depo,creatTime;
  mysql_query('SELECT ta.reqChkFin, ta.resChkFin, ta.reqUser, ta.resUser, '+
  'td.compAlia reqcompAlia, td.compName reqcompName, '+
  'te.compAlia rescompAlia, te.compName rescompName, ta.curr, ta.depo, ta.creatTime  FROM wm_servDisp ta '+
  'LEFT JOIN wm_user tb ON ta.reqUser = tb.user '+
  'LEFT JOIN wm_user tc ON ta.resUser = tc.user '+  
  'LEFT JOIN wm_comp td ON tb.comp = td.comp '+
  'LEFT JOIN wm_comp te ON tc.comp = te.comp '+
  'WHERE ta.servDisp = ?;', [servDisp], function (err, resDet) {
  	reqUser = resDet[0].reqUser;
  	reqcompAlia = resDet[0].reqcompAlia;
  	reqcompName = resDet[0].reqcompName;
  	resUser = resDet[0].resUser;
  	rescompAlia = resDet[0].rescompAlia;
  	rescompName = resDet[0].rescompName;
  	curr = resDet[0].curr;
  	depo = resDet[0].depo;
  	creatTime = resDet[0].creatTime;
    if (resDet[0].resChkFin == 1){
      callback(1, '该保函已经确认过。')
    }
    else {
      if (resDet[0].reqChkFin == 1){
        if (resChkFin == '1') {
          mysql_query('UPDATE wm_servDisp SET resChkFin = 1, resFinTime = NOW(), guarStat = 30 WHERE servDisp = ?;',
            [servDisp], function (err, resDet2) {
              if (err){
                callback(1, '确认失败。')
              }
              else {
                callback(0, 1)
              }
            });
        }
        else {
          mysql_query('UPDATE wm_servDisp SET resChkFin = 2, resFinDet = ?, guarStat = 50 WHERE servDisp = ?;',
            [resFinDet,servDisp], function (err, resDet2) {
              if (err){
                callback(1, '修改失败。')
              }
              else {
                callback(0, 0)
              }
            });
        }
      }
      else{
        if (resChkFin == '1') {
          mysql_query('UPDATE wm_servDisp SET resChkFin = 1, resFinTime = NOW() WHERE servDisp = ?;',
            [servDisp], function (err, resDet2) {
              if (err){
                callback(1, '确认失败。')
              }
              else {
                callback(0, 0)
              }
            });
        }
        else {
          mysql_query('UPDATE wm_servDisp SET resChkFin = 2, resFinDet = ?, guarStat = 50 WHERE servDisp = ?;',
            [resFinDet, servDisp], function (err, resDet2) {
              if (err){
                callback(1, '修改失败。')
              }
              else {
                callback(0, 0)
              }
            });
        }
      }
    }
  });
};

//求舱方确认对方完成
module.exports.reqFin = function(servDisp, reqChkFin, reqFinDet, callback) {
	var reqUser,reqcompAlia,reqcompName,resUser,rescompAlia,rescompName,curr,depo,creatTime;
  mysql_query('SELECT ta.reqChkFin, ta.resChkFin, ta.reqUser, ta.resUser, '+
  'td.compAlia reqcompAlia, td.compName reqcompName, '+
  'te.compAlia rescompAlia, te.compName rescompName, ta.curr, ta.depo, ta.creatTime  FROM wm_servDisp ta '+
  'LEFT JOIN wm_user tb ON ta.reqUser = tb.user '+
  'LEFT JOIN wm_user tc ON ta.resUser = tc.user '+  
  'LEFT JOIN wm_comp td ON tb.comp = td.comp '+
  'LEFT JOIN wm_comp te ON tc.comp = te.comp '+
  'WHERE ta.servDisp = ?;', [servDisp], function (err, resDet) {
  	reqUser = resDet[0].reqUser;
  	reqcompAlia = resDet[0].reqcompAlia;
  	reqcompName = resDet[0].reqcompName;
  	resUser = resDet[0].resUser;
  	rescompAlia = resDet[0].rescompAlia;
  	rescompName = resDet[0].rescompName;
  	curr = resDet[0].curr;
  	depo = resDet[0].depo;
  	creatTime = resDet[0].creatTime;  	
    if (resDet[0].reqChkFin == 1){
      callback(1, '该保函已经确认过。')
    }
    else {
      if (resDet[0].resChkFin == 1){
        if (reqChkFin == '1') {
          mysql_query('UPDATE wm_servDisp SET reqChkFin = 1, reqFinTime = NOW(), guarStat = 30 WHERE servDisp = ?;',
            [servDisp], function (err, resDet2) {
              if (err){
                callback(1, '确认失败。')
              }
              else {
                callback(0, 1)
              }
            });
        }
        else {
          mysql_query('UPDATE wm_servDisp SET reqChkFin = 2, reqFinDet = ?, guarStat = 50 WHERE servDisp = ?;',
            [reqFinDet,servDisp], function (err, resDet2) {
              if (err){
                callback(1, '修改失败。')
              }
              else {
                callback(0, 0)
              }
            });
        }
      }
      else{
        if (reqChkFin == '1') {
          mysql_query('UPDATE wm_servDisp SET reqChkFin = 1, reqFinTime = NOW() WHERE servDisp = ?;',
            [servDisp], function (err, resDet2) {
              if (err){
                callback(1, '确认失败。')
              }
              else {
                callback(0, 0)
              }
            });
        }
        else {
          mysql_query('UPDATE wm_servDisp SET reqChkFin = 2, reqFinDet = ?, guarStat = 50 WHERE servDisp = ?;',
            [reqFinDet,servDisp], function (err, resDet2) {
              if (err){
                callback(1, '修改失败。')
              }
              else {
                callback(0, 0)
              }
            });
        }
      }
    }
  });
};

//修改状态60(撤销)
module.exports.chgStat60 = function(servDisp, callback) {
  mysql_query('SELECT reqUser FROM wm_servDisp WHERE servDisp = ?;', [servDisp], function (err, resDet){
    if (resDet[0].reqUser > 0){
      callback(1, '该服务已被购买，不可撤销。');
    }
    else {
      mysql_query('UPDATE wm_servDisp SET guarStat = 60 WHERE servDisp = ? AND guarStat = 0;', [servDisp], function (err, resDet2){
        if (err){
          callback(1, '撤销失败。');
        }
        else {
          callback(0);
        }
      });
    }
  });
};

//修改状态40(取消)
module.exports.chgStat40 = function(servDisp, user, callback) {
  mysql_query('UPDATE wm_servDisp SET guarStat = 40, shutTime = NOW(), shutUser = ? WHERE servDisp = ?;', [user, servDisp], function (err, resDet2){
    if (err){
      callback(1, '取消失败。')
    }
    else {
      callback(0)
    }
  });
};

//供服务人备注
module.exports.resLabe = function(servDisp, labe, callback) {
  mysql_query('UPDATE wm_servDisp SET resLabe = ? WHERE servDisp = ?;', [labe, servDisp], callback);
};

//求服务人备注
module.exports.reqLabe = function(servDisp, labe, callback) {
  mysql_query('UPDATE wm_servDisp SET reqLabe = ? WHERE servDisp = ?;', [labe, servDisp], callback);
};

//供服务人履约证明图片
module.exports.resFile = function(servDisp, filePath, callback) {
  mysql_query('UPDATE wm_servDisp SET resFile = ? WHERE servDisp = ?;', [filePath, servDisp], callback);
};

//求舱人履约证明图片
module.exports.reqFile = function(servDisp, filePath, callback) {
  mysql_query('UPDATE wm_servDisp SET reqFile = ? WHERE servDisp = ?;', [filePath, servDisp], callback);
};
