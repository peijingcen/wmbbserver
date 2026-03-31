'use strict';

var mysql_query = require('../mysql/mysql_query');

//添加明细
module.exports.addDepoRes = function(user, comp, ID, bID, cabType, curr, amount, balance, labe, callback) {
  mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, ID, bID, cabType, curr, amount, balance, creatTime, labe) ' +
    'VALUES( ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?);',
    [user, comp, ID, bID, cabType, curr, amount, balance, labe], callback);
};



//总行数
module.exports.getCabDispCount = function(user, serv, depaPort, destPort, carr, cabSt, resAcco, listType, callback) {
  var param = [];
  var sql = 'SELECT COUNT(1) AS totalRows FROM wm_cabDisp ta ' +
    'LEFT JOIN wm_user tb ON ta.resUser = tb.`user` ' +
    'LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
    'LEFT JOIN wm_user tb1 ON ta.reqUser = tb1.user ' +
    'LEFT JOIN wm_comp tc1 ON tb1.comp = tc1.comp ' +
    'WHERE ta.stat <> 60 ' ;

  if (serv && serv != '0') {
    sql += ' AND ta.serv = ? ';
    param.push(serv);
  }
  if (depaPort && depaPort != '0') {
    sql += ' AND ta.depaPort = ? ';
    param.push(depaPort);
  }
  if (destPort && destPort != '0') {
    sql += ' AND ta.destPort = ? ';
    param.push(destPort);
  }
  if (carr && carr != '0') {
    sql += ' AND ta.carr = ? ';
    param.push(carr);
  }
  if (resAcco) {
    sql += ' AND tb.userAcco = ? ';
    param.push(resAcco);
  }
  if (listType == 1) {//看别人（有效）展示
    sql += 'AND ta.cabType =2 AND ta.resUser <> ? AND ta.reqUser = 0 AND ta.stat = 0 AND TIMESTAMPDIFF(SECOND,Now(),ta.expiTime) >0 ' +
      'AND (length(IFNULL(ta.SendTo,\'\'))=0 OR (length(IFNULL(ta.SendTo,\'\'))>0 AND CcontainSubstr(?,ta.SendTo)=1))';
    param.push(user,user);
  }
  else if (listType == 2) {//看自己发布的 未成交
    sql += 'AND ta.cabType =2 AND (ta.resUser = ? or tc.admi = ?) AND ta.reqUser = 0 ';
    param.push(user,user);
  }
  else if (listType == 3) {//看自己发布的 成交
    sql += 'AND ta.cabType =2 AND (ta.resUser = ? or tc.admi = ?) AND ta.reqUser > 0 ';
    param.push(user,user);
  }
  else if (listType == 4) {//看自己购买的
    sql += 'AND ta.cabType =2 AND (ta.reqUser = ? or tc1.admi = ?) ';
    param.push(user,user);
  }
  else if (listType == 5) {//看自己发布的
    sql += 'AND ta.cabType =2 AND (ta.resUser = ? or tc.admi = ?) ';
    param.push(user,user);
  }
  else if (listType == 6) {//求舱发起，求舱列表
    sql += 'AND ta.cabType =1 AND (ta.reqUser = ? or tc1.admi = ?) AND ta.resUser > 0 ';
    param.push(user,user);
  }
  else if (listType == 7) {//求舱发起，供舱舱列表
    sql += 'AND ta.cabType =1 AND (ta.resUser = ? or tc.admi = ?) AND ta.reqUser > 0 ';
    param.push(user,user);
  }


  if (cabSt == '10') { //正常
    sql += 'AND ta.stat = 10 ';
  }
  else if (cabSt == '20'){//过期
    sql += 'AND ta.stat = 20 ';
  }
  else if (cabSt == '30'){//履约
    sql += 'AND ta.stat = 30 ';
  }
  else if (cabSt == '40'){//退关
    sql += 'AND ta.stat = 40 ';
  }
  else if (cabSt == '50'){//争议
    sql += 'AND ta.stat = 50 ';
  }
  else if (cabSt == '60'){//撤销
    sql += 'AND ta.stat = 60 ';
  }
  sql += ';';

  mysql_query(sql, param, callback);
};

//列表
module.exports.getCabDisps = function(rowCount, pageIndex, user, serv, depaPort, destPort, carr, cabSt, resAcco, listType, callback) {
  var param = [];
  console.log('user='+user); 
  console.log('serv='+serv);
  console.log('depaPort='+depaPort);
  console.log('destPort='+destPort);
  console.log('carr='+carr);
  console.log('cabSt='+cabSt);
  console.log('resAcco='+resAcco);
  console.log('listType='+listType);
  var sql = 'SELECT ta.cabDisp, ta.resUser, tc.comp resComp, IFNULL(tc.compAlia,tb.compAlia) resCompAlia, tb1.mobi, tg.carrName,' +
    'tb.userAcco resAcco, tb.`name` resName, ta.reqUser, tc1.comp reqComp, IFNULL(tc1.compAlia,tb1.compAlia) reqCompAlia, ' +
    'tb1.userAcco reqAcco, tb1.`name` reqName, td.servName, te.portName depaPortName, te.chsName depaChsName, ' +
    'tf.portName destPortName, tf.chsName destChsName, ta.closTime, ta.sailTime, ta.creatTime, ta.curr, ta.allDepo, ' +
    'ta.BuyTime, ta.stat, ta.goodsStat, ta.cabFee, ta.showname, ta.shutTime, ti.winTime ' +
    'FROM wm_cabDisp ta ' +
    'LEFT JOIN wm_user tb ON ta.resUser = tb.`user` ' +
    'LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
    'LEFT JOIN wm_user tb1 ON ta.reqUser = tb1.user ' +
    'LEFT JOIN wm_comp tc1 ON tb1.comp = tc1.comp ' +
    'LEFT JOIN wm_serv td ON ta.serv = td.serv ' +
    'LEFT JOIN wm_port te ON ta.depaPort = te.`port` ' +
    'LEFT JOIN wm_carr tg ON ta.carr = tg.carr ' +
    'LEFT JOIN wm_port tf ON ta.destPort = tf.`port` ' +
    'LEFT JOIN wm_enqu th ON ta.enqu = th.enqu '+
    'LEFT JOIN wm_repl ti ON th.repl = ti.repl '+
    'WHERE 1=1 ';
  if (serv && serv != '0') {
    sql += ' AND ta.serv = ? ';
    param.push(serv);
  }
  if (depaPort && depaPort != '0') {
    sql += ' AND ta.depaPort = ? ';
    param.push(depaPort);
  }
  if (destPort && destPort != '0') {
    sql += ' AND ta.destPort = ? ';
    param.push(destPort);
  }
  if (carr && carr != '0') {
    sql += ' AND ta.carr = ? ';
    param.push(carr);
  }
  if (resAcco) {
    sql += ' AND tb.userAcco = ? ';
    param.push(resAcco);
  }
  if (listType == 1) {//看别人（有效）展示
    sql += 'AND ta.cabType =2 AND ta.resUser <> ? AND ta.reqUser = 0 AND ta.stat = 0 AND TIMESTAMPDIFF(SECOND,Now(),ta.expiTime) > 0 ' +
      'AND (length(IFNULL(ta.SendTo,\'\'))=0 OR (length(IFNULL(ta.SendTo,\'\'))>0 AND CcontainSubstr(?,ta.SendTo)=1)) ';    //指定接收人
    param.push(user,user);
  }
  else if (listType == 2) {//看自己发布的 未成交
    sql += 'AND ta.cabType =2 AND (ta.resUser = ? or tc.admi = ?) AND ta.reqUser = 0 ';
    param.push(user,user);
  }
  else if (listType == 3) {//看自己发布的 成交
    sql += 'AND ta.cabType =2 AND (ta.resUser = ? or tc.admi = ?) AND ta.reqUser > 0 ';
    param.push(user,user);
  }
  else if (listType == 4) {//看自己购买的
    sql += 'AND ta.cabType =2 AND (ta.reqUser = ? or tc1.admi = ?) ';
    param.push(user,user);
  }
  else if (listType == 5 ) {//看自己发布的
    sql += 'AND ta.cabType =2 AND (ta.resUser = ? or tc.admi = ?) ';
    param.push(user,user);
  }
  else if (listType == 6) {//求舱发起，求舱列表
    sql += 'AND ta.cabType =1 AND (ta.reqUser = ? or tc1.admi = ?) AND ta.resUser > 0 ';
    param.push(user,user);
  }
  else if (listType == 7) {//求舱发起，供舱舱列表
    sql += 'AND ta.cabType =1 AND (ta.resUser = ? or tc.admi = ?) AND ta.reqUser > 0 ';
    param.push(user,user);
  }

  if (cabSt == '10') { //正常
    sql += 'AND ta.stat = 10 ';
  }
  else if (cabSt == '20'){//展示过期
    sql += 'AND ta.stat = 20 ';
  }
  else if (cabSt == '30'){//履约
    sql += 'AND ta.stat = 30 ';
  }
  else if (cabSt == '40'){//退关
    sql += 'AND ta.stat = 40 ';
  }
  else if (cabSt == '50'){//争议
    sql += 'AND ta.stat = 50 ';
  }
  else if (cabSt == '60'){//展示撤销
    sql += 'AND ta.stat = 60 ';
  }

  sql += 'ORDER BY ta.cabDisp DESC ';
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
module.exports.getCabDisp = function(cabDisp, callback) {  
	console.log('cabDisp='+cabDisp);
  mysql_query('SELECT ta.cabDisp, ta.cabType, ta.enqu, th.repl, ta.resUser, tc.comp resComp, tc.compAlia resCompAlia, tc.compName rescompName, ' +
    'tb.userAcco resAcco, tb.`name` resName, tb.mobi resmobi, ta.reqUser, tb1.name reqName,  tc1.comp reqComp, tc1.compAlia reqCompAlia, tc1.compName reqcompName, ' +
    'tb1.userAcco reqAcco, tb1.`name` reqName, tb1.mobi reqmobi, ta.serv, td.servName, ta.carr, tg.carrName, tc.Payment, ' +
    'tc.invoicecompName resinvoicecompName, tc.invoiceEcompName resinvoiceEcompName, tc.invoiceAdd resinvoiceAdd, tc.invoiceEAdd resinvoiceEAdd, '+ 
    'tc.RMBbank resRMBbank, tc.RMBbankNo resRMBbankNo, tc.USDbank resUSDbank, tc.USDbankNo resUSDbankNo, tc.TaxNo resTaxNo, tc.mailadd resmailadd, tc.IsGtaxpayer resIsGtaxpayer, tc.licestr reslicestr, '+ 

    'tc1.invoicecompName reqinvoicecompName, tc1.invoiceEcompName reqinvoiceEcompName, tc1.invoiceAdd reqinvoiceAdd, tc1.invoiceEAdd reqinvoiceEAdd, '+ 
    'tc1.RMBbank reqRMBbank, tc1.RMBbankNo reqRMBbankNo, tc1.USDbank reqUSDbank, tc1.USDbankNo reqUSDbankNo, tc1.TaxNo reqTaxNo, tc1.mailadd reqmailadd, tc1.IsGtaxpayer reqIsGtaxpayer, tc1.licestr reqlicestr, '+ 

    'ta.depaPort, te.portName depaPortName, te.chsName depaChsName, ta.destPort, tf.portName destPortName, tf.chsName destChsName, ' +
    'ta.creatTime, ta.curr, ta.currCos, ta.depo, td1.servName inldType, ta.reqLabe, ta.reqFile, ta.resLabe, ta.resFile, ' +
    'ta.resPref, ta.reqPref, ta.closTime, ta.sailTime, ta.expiTime,  ta.stat, ta.goodsStat, ta.shutUser, tb2.name shutname, ' +
    'ta.resChkFin, IFNULL(ta.resFinDet,\'\') resFinDet, ta.resFinTime, ta.reqChkFin, IFNULL(ta.reqFinDet,\'\') reqFinDet, ta.reqFinTime, ta.clas, ta.unno, ta.leng, ta.widt, ' +
    'ta.high, IFNULL(ta.GP20,0) GP20, IFNULL(ta.GP20Fee,0) GP20Fee,IFNULL(ta.GP20Cos,0) GP20Cos, IFNULL(ta.GP40,0) GP40, IFNULL(ta.GP40Fee,0) GP40Fee, IFNULL(ta.GP40Cos,0) GP40Cos, IFNULL(ta.NOR40,0) NOR40, IFNULL(ta.NOR40Fee,0) NOR40Fee, IFNULL(ta.NOR40Cos,0) NOR40Cos, ' +
    'IFNULL(ta.HQ40,0) HQ40, IFNULL(ta.HQ40Fee,0) HQ40Fee, IFNULL(ta.HQ40Cos,0) HQ40Cos, IFNULL(ta.HQ45,0) HQ45, IFNULL(ta.HQ45Fee,0) HQ45Fee, IFNULL(ta.HQ45Cos,0) HQ45Cos, IFNULL(ta.RF20,0) RF20, IFNULL(ta.RF20Fee,0) RF20Fee, IFNULL(ta.RF20Cos,0) RF20Cos, ' +
    'IFNULL(ta.RF40,0) RF40, IFNULL(ta.RF40Fee,0) RF40Fee, IFNULL(ta.RF40Cos,0) RF40Cos, IFNULL(ta.FR20,0) FR20, IFNULL(ta.FR20Fee,0) FR20Fee, IFNULL(ta.FR20Cos,0) FR20Cos, IFNULL(ta.FR40,0) FR40, IFNULL(ta.FR40Fee,0) FR40Fee, IFNULL(ta.FR40Cos,0) FR40Cos, ' +
    'IFNULL(ta.bulk,0) bulk, IFNULL(ta.wate,0) wate, IFNULL(ta.itemName,\'\') itemName, '+
    'IFNULL(ta.allDepo,0) allDepo, IFNULL(ta.cabFee,0) cabFee, ta.showname, ta.shutTime, tb2.name shutname, ta.label, IFNULL(ta.delayhours,0) delayhours, IFNULL(ta.NonDep,0) NonDep, ti.winTime, ' +
    'ta.trans, ta.voyage, ta.lastShutTime, tm.balance reqbalance, tn.balance resbalance, IFNULL(ta.IsEv,0) IsEv, tl.Result EvResult, '+
    'tl.Remark EvRemark, ta.sendTo, ta.BuyTime, ta.creatTime, ' +
    'tx.good resgood, tx.middle resmiddle, tx.bad resbad, tx.times restimes, tx.recetimes resrecetimes, tx.Paytimes resPaytimes, tx.resshut resresshut, tx.reqshut resreqshut, '+
    'ty.good reqgood, ty.middle reqmiddle, ty.bad reqbad, ty.times reqtimes, ty.recetimes reqrecetimes, ty.Paytimes reqPaytimes, ty.resshut reqresshut, ty.reqshut reqreqshut, '+
    'IFNULL(ta.GP20Cos,0)+IFNULL(ta.GP40Cos,0)+IFNULL(ta.NOR40Cos,0)+IFNULL(ta.HQ40Cos,0)+IFNULL(ta.HQ45Cos,0)+IFNULL(ta.RF20Cos,0)+IFNULL(ta.RF40Cos,0)+IFNULL(ta.FR20Cos,0)+IFNULL(ta.FR40Cos,0)+IFNULL(ta.depoCos,0) allDepoCos '+
    'FROM wm_cabDisp ta '+
    'LEFT JOIN wm_user tb ON ta.resUser = tb.`user` ' +
    'LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
    'LEFT JOIN wm_user tb1 ON ta.reqUser = tb1.user ' +
    'LEFT JOIN wm_comp tc1 ON tb1.comp = tc1.comp ' +
    'LEFT JOIN wm_user tb2 ON ta.shutUser = tb2.`user` ' +
    'LEFT JOIN wm_serv td ON ta.serv = td.serv ' +
    'LEFT JOIN wm_serv td1 ON ta.inldType = td1.serv ' +
    'LEFT JOIN wm_port te ON ta.depaPort = te.`port` ' +
    'LEFT JOIN wm_port tf ON ta.destPort = tf.`port` ' +
    'LEFT JOIN wm_carr tg ON ta.carr = tg.carr ' +
    'LEFT JOIN wm_enqu th ON ta.enqu = th.enqu '+
    'LEFT JOIN wm_repl ti ON th.repl = ti.repl '+
    'LEFT JOIN v_balance tm ON tm.user = ta.reqUser AND tm.curr = ta.curr ' +
    'LEFT JOIN v_balance tn ON tn.user = ta.resUser AND tn.curr = ta.curr ' +
    'LEFT JOIN (select evaluation, ID, Result, Remark from wm_evaluation where Etype = \'CW\') tl ON tl.ID = ta.cabDisp '+ 
    'LEFT JOIN wm_evaluationStat tx ON tx.user = ta.resUser ' +
    'LEFT JOIN wm_evaluationStat ty ON ty.user = ta.reqUser ' +
    'WHERE ta.cabDisp = ?', [cabDisp], callback);
};

//新建
module.exports.newCabDisp = function(resUser, serv, carr, depaPort, destPort, curr, currCos, resPref, reqPref, closTime,
                                     sailTime, expiTime, lastShutTime, clas, unno, leng, widt, high,
                                     GP20, GP20Fee, GP20Cos, GP40, GP40Fee, GP40Cos,
                                     NOR40, NOR40Fee, NOR40Cos, HQ40, HQ40Fee, HQ40Cos, HQ45, HQ45Fee, HQ45Cos,
                                     RF20, RF20Fee, RF20Cos, RF40, RF40Fee, RF40Cos, FR20, FR20Fee, FR20Cos,
                                     FR40, FR40Fee, FR40Cos, depo, depoCos, bulk, wate, itemName, allDepo, trans, voyage, showname, label, delayhours, sendTo, platUser, callback) {
  mysql_query('INSERT INTO wm_cabDisp (resUser, cabType, serv, carr, depaPort, destPort, curr, currCos, resPref, reqPref, closTime, ' +
    'sailTime, creatTime, expiTime, lastShutTime, stat, clas, unno, leng, widt, high, ' +
    'GP20, GP20Fee, GP20Cos, GP40, GP40Fee, GP40Cos, ' +
    'NOR40, NOR40Fee, NOR40Cos, HQ40, HQ40Fee, HQ40Cos, HQ45, HQ45Fee, HQ45Cos, ' +
    'RF20, RF20Fee, RF20Cos, RF40, RF40Fee, RF40Cos, FR20, FR20Fee, FR20Cos, ' +
    'FR40, FR40Fee, FR40Cos, depo, depoCos, bulk, wate, itemName, allDepo, trans, voyage, showname, label, delayhours, sendTo,IsEv, platUser) VALUES ' +
    '(?, 2, ?, ?, ?, ?, ?, ?, ?, ?, ?, ' +
    '?, NOW(), ?, ?, 0, ?, ?, ?, ?, ?, ' +
    '?, ?, ?, ?, ?, ?, ' +
    '?, ?, ?, ?, ?, ?, ?, ?, ?, ' +
    '?, ?, ?, ?, ?, ?, ?, ?, ?, ' +
    '?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);',
    [resUser, serv, carr, depaPort, destPort, curr, currCos, resPref, reqPref, closTime,
      sailTime, expiTime, lastShutTime, clas, unno, leng, widt, high,
      GP20, GP20Fee, GP20Cos, GP40, GP40Fee, GP40Cos,
      NOR40, NOR40Fee, NOR40Cos, HQ40, HQ40Fee, HQ40Cos, HQ45, HQ45Fee, HQ45Cos,
      RF20, RF20Fee, RF20Cos, RF40, RF40Fee, RF40Cos, FR20, FR20Fee, FR20Cos,
      FR40, FR40Fee, FR40Cos, depo, depoCos, bulk, wate, itemName, allDepo, trans, voyage, showname, label, delayhours, sendTo, -1, platUser], callback);
};

//购买
module.exports.buyCabDisp = function(cabDisp, reqUser, inldType, NonDep, callback) {
  mysql_query('UPDATE wm_cabDisp SET stat = 10, reqUser = ?, inldType = ?, BuyTime = NOW(), NonDep = ? WHERE cabDisp = ? AND reqUser = 0;', [reqUser, inldType, NonDep, cabDisp], callback);
};

//供舱方确认对方完成
module.exports.resFin = function(cabDisp, resChkFin, resFinDet, callback) {
	var reqUser,reqcompAlia,reqcompName,resUser,rescompAlia,rescompName,curr,depo,creatTime;
  mysql_query('SELECT ta.reqChkFin, ta.resChkFin, ta.reqUser, ta.resUser,  '+
    'td.compAlia reqcompAlia, td.compName reqcompName, '+
  	'te.compAlia rescompAlia, te.compName rescompName, ta.curr, ta.allDepo, ta.creatTime '+
  	'FROM wm_cabDisp ta '+
	  'LEFT JOIN wm_user tb ON ta.reqUser = tb.user '+
	  'LEFT JOIN wm_user tc ON ta.resUser = tc.user '+  
	  'LEFT JOIN wm_comp td ON tb.comp = td.comp '+
	  'LEFT JOIN wm_comp te ON tc.comp = te.comp '+    
    ' WHERE ta.cabDisp = ?;', [cabDisp], function (err, resDet) {
  	reqUser = resDet[0].reqUser;
  	reqcompAlia = resDet[0].reqcompAlia;
  	reqcompName = resDet[0].reqcompName;
  	resUser = resDet[0].resUser;
  	rescompAlia = resDet[0].rescompAlia;
  	rescompName = resDet[0].rescompName;
  	curr = resDet[0].curr;
  	depo = resDet[0].allDepo;
  	creatTime = resDet[0].creatTime;    	
    if (resDet[0].resChkFin == 1){
      callback(1, '该保函已经确认过。')
    }
    else {
      if (resDet[0].reqChkFin == 1){
        if (resChkFin == '1') {
          mysql_query('UPDATE wm_cabDisp SET resChkFin = 1, resFinTime = NOW(), stat = 30 WHERE cabDisp = ?;',
            [cabDisp], function (err, resDet2) {
              if (err){
                callback(1, '确认失败。')
              }
              else {
                callback(0, 1)
              }
            });
        }
        else {
          mysql_query('UPDATE wm_cabDisp SET resChkFin = 2, resFinDet = ?, stat = 50 WHERE cabDisp = ?;',
            [resFinDet,cabDisp], function (err, resDet2) {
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
          mysql_query('UPDATE wm_cabDisp SET resChkFin = 1, resFinTime = NOW(), stat = 30  WHERE cabDisp = ?;',
            [cabDisp], function (err, resDet2) {
            if (err){
              callback(1, '确认失败。')
            }
            else {
              callback(0, 0)
            }
          });
        }
        else {
          mysql_query('UPDATE wm_cabDisp SET resChkFin = 2, resFinDet = ?, stat = 50 WHERE cabDisp = ?;',
            [resFinDet,cabDisp], function (err, resDet2) {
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
module.exports.reqFin = function(cabDisp, reqChkFin, reqFinDet, callback) {
	var reqUser,reqcompAlia,reqcompName,resUser,rescompAlia,rescompName,curr,depo,creatTime;
  mysql_query('SELECT ta.reqChkFin, ta.resChkFin, ta.reqUser, ta.resUser,  '+
    'td.compAlia reqcompAlia, td.compName reqcompName, '+
  	'te.compAlia rescompAlia, te.compName rescompName, ta.curr, ta.allDepo, ta.creatTime '+
  	'FROM wm_cabDisp ta '+
	  'LEFT JOIN wm_user tb ON ta.reqUser = tb.user '+
	  'LEFT JOIN wm_user tc ON ta.resUser = tc.user '+  
	  'LEFT JOIN wm_comp td ON tb.comp = td.comp '+
	  'LEFT JOIN wm_comp te ON tc.comp = te.comp '+    
    ' WHERE ta.cabDisp = ?;', [cabDisp], function (err, resDet) {
  	reqUser = resDet[0].reqUser;
  	reqcompAlia = resDet[0].reqcompAlia;
  	reqcompName = resDet[0].reqcompName;
  	resUser = resDet[0].resUser;
  	rescompAlia = resDet[0].rescompAlia;
  	rescompName = resDet[0].rescompName;
  	curr = resDet[0].curr;
  	depo = resDet[0].allDepo;
  	creatTime = resDet[0].creatTime;     	
    if (resDet[0].reqChkFin == 1){
      callback(1, '该保函已经确认过。')
    }
    else {
      if (resDet[0].resChkFin == 1){
        if (reqChkFin == '1') {
          mysql_query('UPDATE wm_cabDisp SET reqChkFin = 1, reqFinTime = NOW(), stat = 30 WHERE cabDisp = ?;',
            [cabDisp], function (err, resDet2) {
              if (err){
                callback(1, '确认失败。')
              }
              else {
                callback(0, 1)
              }
            });
        }
        else {
          mysql_query('UPDATE wm_cabDisp SET reqChkFin = 2, reqFinDet = ?, stat = 50 WHERE cabDisp = ?;',
            [reqFinDet,cabDisp], function (err, resDet2) {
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
          mysql_query('UPDATE wm_cabDisp SET reqChkFin = 1, reqFinTime = NOW() WHERE cabDisp = ?;',
            [cabDisp], function (err, resDet2) {
            if (err){
              callback(1, '确认失败。')
            }
            else {
              callback(0, 0)
            }
          });
        }
        else {
          mysql_query('UPDATE wm_cabDisp SET reqChkFin = 2, reqFinDet = ?, stat = 50 WHERE cabDisp = ?;',
            [reqFinDet,cabDisp], function (err, resDet2) {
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
module.exports.chgStat60 = function(cabDisp, callback) {
  mysql_query('SELECT reqUser FROM wm_cabDisp WHERE cabDisp = ?;', [cabDisp], function (err, resDet){
    if (resDet[0].reqUser > 0){
      callback(1, '该舱位已被购买，不可撤销。')
    }
    else {
      mysql_query('UPDATE wm_cabDisp SET stat = 60 WHERE cabDisp = ? AND stat = 0 ;', [cabDisp], function (err, resDet2){
        if (err){
          callback(1, '取消失败。')
        }
        else {
          callback(0)
        }
      });
    }
  });
};

//修改状态40(取消)
module.exports.chgStat40 = function(cabDisp, user, callback) {
  mysql_query('SELECT stat, reqUser, resUser FROM wm_cabDisp WHERE cabDisp = ?;', [cabDisp], function (err, resDet){
    if (resDet[0].reqUser > 0 && resDet[0].resUser > 0){
      mysql_query('UPDATE wm_cabDisp SET stat = 40, shutTime = NOW(), shutUser = ? WHERE cabDisp = ? AND stat = 10 ;', [user, cabDisp], function (err, resDet2){
        if (err){
          callback(1, '取消失败。')
        }
        else {
          callback(0)
        }
      });
    }
    else {
      callback(1, '该舱位已未被购买，或为不可取消状态。')
    }
  });
};

//供舱人备注
module.exports.resLabe = function(cabDisp, labe, callback) {
  mysql_query('UPDATE wm_cabDisp SET resLabe = ? WHERE cabDisp = ?;', [labe, cabDisp], callback);
};

//求舱人备注
module.exports.reqLabe = function(cabDisp, labe, callback) {
  mysql_query('UPDATE wm_cabDisp SET reqLabe = ? WHERE cabDisp = ?;', [labe, cabDisp], callback);
};

//供舱人履约证明图片
module.exports.resFile = function(cabDisp, filePath, callback) {
  mysql_query('UPDATE wm_cabDisp SET resFile = ? WHERE cabDisp = ?;', [filePath, cabDisp], callback);
};

//求舱人履约证明图片
module.exports.reqFile = function(cabDisp, filePath, callback) {
  mysql_query('UPDATE wm_cabDisp SET reqFile = ? WHERE cabDisp = ?;', [filePath, cabDisp], callback);
};

//发送微信时数据获取
module.exports.getcabDispWeixin = function(cabDisp, callback){
  mysql_query('SELECT ta.cabDisp, ta.resUser,tb.`name` resName, ta.reqUser, tb.userAcco resAcco, '+
  	'tc.compAlia resCompAlia, tc.compName rescompName, ' +
    'td.`name` reqName, td.userAcco reqAcco, te.compAlia reqCompAlia, te.compName reqcompName, ta.curr, ' +
    'case when ta.curr=1 then \'人民币\' when ta.curr=2 then  \'美元\' end currName, ta.depo, ta.stat, '+
    'expiTime FROM wm_cabDisp ta ' +
    'LEFT JOIN wm_user tb ON ta.resUser = tb.`user` LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
    'LEFT JOIN wm_user td ON ta.reqUser = td.`user` LEFT JOIN wm_comp te ON td.comp = te.comp ' +
    'WHERE ta.cabDisp = ?', [cabDisp], callback);
};

//获取最近接收人10条
module.exports.getLatecabDispUsers = function(user, callback) {
	console.log('user='+user);
  mysql_query('SELECT tb.`user`, tb.`name`, tb.userAcco, tb.compAlia, 0 comp, tk.VIPType FROM wm_cabDisp ta ' +
    'INNER JOIN v_user tb ON ta.reqUser = tb.`user` ' +
    'LEFT JOIN wm_VIP tk on (tb.user = tk.user OR (tb.comp > 0 AND tb.comp = tk.comp)) AND tk.checked = 1 ' +
    'AND tk.memb IN (select max(memb) memb  from wm_VIP where checked = 1 GROUP BY comp ) ' +
    'AND DATEDIFF(NOW(),tk.startTime) >=0 and DATEDIFF(NOW(),tk.endTime) <=0 '+
    'AND DATEDIFF(NOW(),tk.endTime) <= 0 ' +
    'WHERE ta.resUser = ? GROUP BY ta.reqUser ORDER BY ta.cabDisp DESC LIMIT 10 ;',
    [user], callback);
};

//判断争议
module.exports.controversy = function() {
	console.log('controversy');
  mysql_query('UPDATE wm_cabDisp SET stat = 50 WHERE reqUser > 0 AND stat = 10 AND TIMESTAMPDIFF(SECOND,sailTime,NOW()) > 432000;',
    []);
};

//过期处理
module.exports.overdueDisp = function() {
	console.log('overdueDisp');
  mysql_query('SELECT cabDisp FROM wm_cabDisp WHERE stat = 0 AND (reqUser = 0 OR resUser = 0) AND TIMESTAMPDIFF(SECOND,expiTime,NOW()) > 0;', [],
    function (err, resRows){
      if (resRows.length > 0){
        var cabs = [];
        resRows.forEach(function (row) {
          cabs.push(row.cabDisp);
        });
        mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, ID, cabType, curr, amount, balance, creatTime, labe) ' +
          'SELECT ta.resUser, tb.comp, ta.cabDisp, 6, ta.curr, ta.allDepo, IFNULL(te.balance,0) + ta.allDepo , ta.expiTime, \'舱位展示过期\' ' +
          'FROM wm_cabDisp ta LEFT JOIN wm_user tb ON ta.resUser = tb.`user` ' +
          'LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
          'LEFT JOIN v_balance te ON te.user = ta.resUser AND te.curr = ta.curr ' +
          'WHERE ta.cabDisp IN (?);', [cabs], function (err, resRows2){
          mysql_query('UPDATE wm_cabDisp SET stat = 20 WHERE cabDisp IN (?);', [cabs])
        })
      }
  })
};
