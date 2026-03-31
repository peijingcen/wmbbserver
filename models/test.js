'use strict';

var mysql_query = require('../mysql/mysql_query');

//创建
module.exports.newProc = function(callback) {
	var sql = 'CREATE PROCEDURE `UPDATESUBSEND`(IN `SubID` int,IN `stat` varchar(10),IN `inpol` varchar(10),IN `inpolcd` varchar(255),IN `indtp` varchar(10),IN `indtpcd` varchar(255),IN  `instatestr` varchar(10000)) '+
			'BEGIN '+
			'DECLARE B CHAR;'+
			'DECLARE C CHAR;'+
			'DECLARE BSend INT;'+
			'DECLARE CSend INT;'+
			'SET @B = (select td.bookingperm from wm_subscriptionitem ta '+
			'INNER JOIN wm_user tb ON ta.cusemail = tb.userAcco '+
			'INNER JOIN wm_user tc ON ta.bookingemail = tc.userAcco '+
			'INNER JOIN wm_subscriptioncustomer td ON tb.user = td.customeruser AND tc.user = td.bookinguser '+
			'WHERE ta.subscriptionitem = SubID); '+
			'SET @C = (select td.customerperm from wm_subscriptionitem ta '+
			'INNER JOIN wm_user tb ON ta.cusemail = tb.userAcco '+
			'INNER JOIN wm_user tc ON ta.bookingemail = tc.userAcco '+
			'INNER JOIN wm_subscriptioncustomer td ON tb.user = td.customeruser AND tc.user = td.bookinguser '+
			'WHERE ta.subscriptionitem = SubID); '+
			'CASE stat '+
			'WHEN \'BKCF\' THEN '+
			'IF substring(@B,1,1)=1 THEN SET @BSend=0; END IF; '+
			'IF substring(@C,1,1)=1 THEN SET @CSend=0; END IF; '+
			'WHEN \'EPRL\' THEN '+
			'IF substring(@B,2,1)=1 THEN SET @BSend=0; END IF; '+
			'IF substring(@C,2,1)=1 THEN SET @CSend=0; END IF; '+
			'WHEN \'STSP\' THEN '+
			'IF substring(@B,3,1)=1 THEN SET @BSend=0; END IF; '+
			'IF substring(@C,3,1)=1 THEN SET @CSend=0; END IF; '+
			'WHEN \'GITM\' THEN '+
			'IF substring(@B,4,1)=1 THEN SET @BSend=0; END IF; '+
			'IF substring(@C,4,1)=1 THEN SET @CSend=0; END IF; '+
			'WHEN \'LOBD\' THEN '+
			'IF substring(@B,5,1)=1 THEN SET @BSend=0; END IF; '+
			'IF substring(@C,5,1)=1 THEN SET @CSend=0; END IF; '+
			'WHEN \'DLPT\' THEN '+
			'IF substring(@B,6,1) = 1 THEN SET @BSend = 0; END IF; '+
			'IF substring(@C,6,1) = 1 THEN SET @CSend = 0; END IF; '+
			'WHEN \'TSLB\' THEN '+
			'IF substring(@B,7,1) = 1 THEN SET @BSend = 0; END IF; '+
			'IF substring(@C,7,1) = 1 THEN SET @CSend = 0; END IF; '+
			'WHEN \'TSDC\' THEN '+
			'IF substring(@B,8,1) = 1 THEN SET @BSend = 0; END IF; '+
			'IF substring(@C,8,1) = 1 THEN SET @CSend = 0; END IF; '+
			'WHEN \'BDAR\' THEN '+
			'IF substring(@B,9,1) = 1 THEN SET @BSend = 0; END IF; '+
			'IF substring(@C,9,1) = 1 THEN SET @CSend = 0; END IF; '+
			'WHEN \'DSCH\' THEN '+
			'IF substring(@B,10,1) = 1 THEN SET @BSend = 0; END IF; '+
			'IF substring(@C,10,1) = 1 THEN SET @CSend = 0; END IF; '+
			'WHEN \'DECL\' THEN '+
			'IF substring(@B,11,1) = 1 THEN SET @BSend = 0; END IF; '+
			'IF substring(@C,11,1) = 1 THEN SET @CSend = 0; END IF; '+
			'WHEN \'PASS\' THEN '+
			'IF substring(@B,12,1) = 1 THEN SET @BSend = 0; END IF; '+
			'IF substring(@C,12,1) = 1 THEN SET @CSend = 0; END IF; '+
			'WHEN \'TMPS\' THEN '+
			'IF substring(@B,13,1) = 1 THEN SET @BSend = 0; END IF; '+
			'IF substring(@C,13,1) = 1 THEN SET @CSend = 0; END IF; '+
			'WHEN \'STCS\' THEN '+
			'IF substring(@B,14,1) = 1 THEN SET @BSend = 0; END IF; '+
			'IF substring(@C,14,1) = 1 THEN SET @CSend = 0; END IF; '+
			'WHEN \'RCVE\' THEN '+
			'IF substring(@B,15,1) = 1 THEN SET @BSend = 0; END IF; '+
			'IF substring(@C,15,1) = 1 THEN SET @CSend = 0; END IF; '+
			'END CASE; '+
			'IF @BSend=0 OR @CSend=0 THEN '+
			'UPDATE wm_subscriptionitem SET IsSub=1,IsbookSend=@BSend,IscusSend=@CSend,state=IFNULL(stat,\'\'),updatetime=NOW(),pol=inpol,polcd=inpolcd,dtp=indtp,dtpcd=indtpcd,statestr=instatestr WHERE subscriptionitem=SubID; '+
			'ELSE '+
			'UPDATE wm_subscriptionitem SET pol=inpol,polcd=inpolcd,dtp=indtp,dtpcd=indtpcd,statestr=instatestr WHERE subscriptionitem=SubID; '+
			'END IF; '+
			'END;';
  mysql_query(sql, [], callback);
};


module.exports.test1 = function(num1, num2, callback) {
	mysql_query('insert into test (num1, num2, `createdate`) values (?, ?, Now()); ',
	  [num1, num2], callback);
}
