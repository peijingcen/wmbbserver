'use strict';

var mysql_query = require('../mysql/mysql_query');

//过期处理
module.exports.overdue = function(userName, user) {
  mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, ID, billNo, cabType, curr, amount, balance, creatTime, labe) ' +
    'SELECT tb.enquer, tb.comp, ta.cabDisp, NULL, 1, ta.curr, ta.depo, ta.depo + IFNULL(td.balance,0), Now(), \'求舱保函过期\' ' +
    'FROM wm_cabDisp ta ' +
    'INNER JOIN wm_enqu tb ON ta.enqu = tb.enqu ' +
    'LEFT JOIN v_balance tc ON tb.enquer = tc.user AND ta.curr = tc.curr ' +
    'WHERE ta.stat = 10 AND TIMESTAMPDIFF(SECOND,NOW(),tb.expiDate) < 0 AND (tb.enquer = ?) AND ta.depo > 0; ' ,
    [user], function(err, result){
      mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, ID, billNo, cabType, curr, amount, balance, creatTime, labe) ' +
        'SELECT tc.repler, tb.comp, ta.cabDisp, NULL, 2, ta.curr, ta.depo, ta.depo + IFNULL(td.balance,0), Now(), \'供舱保函过期\' ' +
        'FROM wm_cabDisp ta INNER JOIN wm_enqu tb ON ta.enqu = tb.enqu  ' +
        'INNER JOIN wm_repl tc ON tb.repl = tc.repl  ' +
        'LEFT JOIN v_balance td ON tc.repler = td.user AND ta.curr = td.curr ' +
        'WHERE ta.stat = 10 AND TIMESTAMPDIFF(SECOND,NOW(),tb.expiDate) < 0 AND (tc.repler = ? ) AND ta.depo > 0;',[user])
    });
};

//总行数
module.exports.getcabDepoCount = function(TimeFrom, TimeTo, userName, user, cabType, curr, callback) {
  var param = [];
  var sql = 'SELECT COUNT(ta.cabDepoDet) AS totalRows FROM wm_cabDepoDet ta '+
    'LEFT JOIN wm_user tu ON ta.`user` = tu.`user` '+
    'LEFT JOIN wm_comp tv ON ta.comp = tv.comp '+
    'LEFT JOIN wm_user tw ON tv.admi = tw.`user` AND tv.comp = tw.comp '+
    'WHERE ta.`user` = ? ';
  param.push(user);
  if(cabType == '1'){
    sql += 'AND ta.cabType IN (1,2,5,6,7,8,9,10) ';
  }
  else if (cabType == '3'){
    sql += 'AND ta.cabType IN (3,11) ';
  }
  else if (cabType == '0'){
    sql += 'AND ta.cabType IN (1,2,3,5,6,7,8,9,10,11) ';
  }
  if (curr && curr!=0){
    sql += 'AND ta.curr = ? ';
    param.push(curr);
  }
  if (TimeFrom) {
    sql += 'AND DATEDIFF(?, creatTime) >= 0 ';
    param.push(TimeFrom);
  }
  if (TimeTo) {
    sql += 'AND DATEDIFF(?, creatTime) <= 0 ';
    param.push(TimeTo);
  }  
  mysql_query(sql, param, callback);
};

//列表
module.exports.getcabDepos = function(rowCount, pageIndex, TimeFrom, TimeTo, userName, user, cabType, curr, callback) {
  var param = [];
  var sql = 'SELECT td.`user`, td.`name`, ta.ID, ta.bID, ta.billNo, ta.curr, '+
    'ta.cabType, tb.stat, ta.amount, ta.balance, ta.creatTime, ta.labe FROM wm_cabDepoDet ta '+
    'LEFT JOIN wm_cabDisp tb ON ta.ID = tb.cabDisp '+
    'LEFT JOIN wm_user td ON ta.`user` = td.`user` '+
    'LEFT JOIN wm_user tu ON ta.`user` = tu.`user` '+
    'LEFT JOIN wm_comp tv ON ta.comp = tv.comp '+
    'LEFT JOIN wm_user tw ON tv.admi = tw.`user` AND tv.comp = tw.comp '+
    'WHERE ta.`user` = ? ';
  param.push(user);
  if(cabType == '1'){
    sql += 'AND ta.cabType IN (1,2,5,6,7,8,9,10) ';
  }
  else if (cabType == '3'){
    sql += 'AND ta.cabType IN (3,11) ';
  }
  else if (cabType == '0'){
    sql += 'AND ta.cabType IN (1,2,3,5,6,7,8,9,10,11) ';
  }
  if (curr && curr!=0){
    sql += 'AND ta.curr = ? ';
    param.push(curr);
  }
  if (TimeFrom) {
    sql += 'AND DATEDIFF(?, creatTime) >= 0 ';
    param.push(TimeFrom);
  }
  if (TimeTo) {
    sql += 'AND DATEDIFF(?, creatTime) <= 0 ';
    param.push(TimeTo);
  }    
  sql += 'ORDER BY ta.cabDepoDet DESC ';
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

//余额
module.exports.getcabResidual = function(userName, user, callback) {
  var a,residual,resiUsd,admi,compAlia,compName,BBplatUser;
  console.log('user='+user);
  console.log('userName='+userName);
  var sql = 'SELECT ta.`user`, ta.comp,tb.compAlia, tb.compName, tb.BBplatUser, CASE WHEN ta.user = tb.admi THEN 1 else 0  END ISadmi FROM wm_user ta ' +
    'INNER JOIN wm_comp tb on ta.comp = tb.comp ' +
    'WHERE ta.userAcco = ? OR (ta.mobi = ? AND ta.mobiBind = 1) LIMIT 1;';
  var param = [userName, userName];
  console.log(sql);
  mysql_query(sql, param, function(err, resUser){
  	console.log('111');
    admi = resUser[0].ISadmi;
    compAlia=resUser[0].compAlia;
    compName=resUser[0].compName;
    BBplatUser=resUser[0].BBplatUser;
    console.log('platUser='+BBplatUser);
    if(user && parseInt(user) > 0) {
      mysql_query('SELECT ta.user, IFNULL(ta.balance,0) residual FROM v_balance ta WHERE ta.user = ? AND curr = 1;',
        [user], function (err, result) {
          if (result.length>0) {
            residual=result[0].residual;
          }
          else {
            residual=0;
          }
          mysql_query('SELECT ta.user, IFNULL(ta.balance,0) resiUsd FROM v_balance ta WHERE ta.user = ? AND curr = 2;',
            [user],function (err, resultUsd) {
              if(!err) {
                if (resultUsd.length>0) {
                  resiUsd=resultUsd[0].resiUsd;
                }
                else {
                  resiUsd=0;
                }
                callback(false,[{"ISadmi":admi,"compAlia":compAlia,"compName":compName,"residual":residual, "resiUsd":resiUsd, "BBplatUser":BBplatUser}]);
              }
              else {
                callback(true,'');
              }
            })
        });
    } else {
      a = resUser[0].user;
      mysql_query('SELECT ta.user, IFNULL(ta.balance,0) residual FROM v_balance ta WHERE ta.user = ? AND curr = 1;',
        [a], function (err, result) {
          if (result.length>0) {
            residual=result[0].residual;
          }
          else {
            residual=0;
          }
          mysql_query('SELECT ta.user, IFNULL(ta.balance,0) resiUsd FROM v_balance ta  WHERE ta.user = ? AND curr = 2;',
            [a],function (err, resultUsd) {
              if(!err) {
                if (resultUsd.length>0) {
                  resiUsd=resultUsd[0].resiUsd;
                }
                else {
                  resiUsd=0;
                }
                //callback(false,[{"ISadmi":admi,"residual":residual, "resiUsd":resiUsd}]);
                callback(false,[{"ISadmi":admi,"compAlia":compAlia,"compName":compName,"residual":residual, "resiUsd":resiUsd, "platUser":BBplatUser}]);
              }
              else {
                callback(true,'');
              }
            })
        });
    }
  });
};

